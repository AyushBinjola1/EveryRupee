import hashlib
import json
import os
import secrets
import re
import urllib.request
import google.genai as genai
from google.genai import types
from io import BytesIO
from typing import Any, List
from uuid import NAMESPACE_URL, uuid5

from dotenv import load_dotenv
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))


CATEGORY_RULES = [
    ("Food", ["ZOMATO", "SWIGGY", "RESTAURANT"]),
    ("Transport", ["UBER", "OLA", "PETROL"]),
    ("Shopping", ["AMAZON", "FLIPKART", "MYNTRA"]),
    ("Housing", ["RENT", "MAID", "ELECTRICITY"]),
]

DATE_COLUMN_CANDIDATES = [
    "transaction_date",
    "date",
    "txn_date",
    "posted_date",
    "value_date",
]

DESCRIPTION_COLUMN_CANDIDATES = [
    "description",
    "narration",
    "details",
    "remarks",
    "merchant",
    "particulars",
]

AMOUNT_COLUMN_CANDIDATES = [
    "amount",
    "transaction_amount",
    "amt",
    "value",
]

TYPE_COLUMN_CANDIDATES = [
    "transaction_type",
    "type",
    "dr_cr",
    "drcr",
    "credit_debit",
    "debit_credit",
]

DEBIT_COLUMN_CANDIDATES = ["debit", "debit_amount", "withdrawal"]
CREDIT_COLUMN_CANDIDATES = ["credit", "credit_amount", "deposit"]


class CreditRiskRequest(BaseModel):
    annual_income: float = Field(..., gt=0)
    total_debt: float = Field(..., ge=0)


class ChatHistoryItem(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=1200)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    history: list[ChatHistoryItem] = Field(default_factory=list)


class SummaryRequest(BaseModel):
    total_debit: float = Field(..., ge=0)
    total_credit: float = Field(..., ge=0)
    categories: dict[str, float] = Field(default_factory=dict)
    count: int = Field(..., ge=0)


def get_allowed_origins() -> List[str]:
    configured_origins = os.getenv("FRONTEND_ORIGINS")

    if configured_origins:
        return [origin.strip() for origin in configured_origins.split(",") if origin.strip()]

    return [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


app = FastAPI(
    title="EveryRupee Engine",
    version="0.1.0",
    description="Deterministic backend services for the EveryRupee fintech platform.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def normalize_column_name(column_name: Any) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "_", str(column_name).strip().lower())
    return normalized.strip("_")


def ensure_csv_upload(file: UploadFile) -> None:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")


def find_column(columns: list[str], candidates: list[str]) -> str | None:
    for candidate in candidates:
        if candidate in columns:
            return candidate
    return None


def parse_numeric_series(series: pd.Series) -> pd.Series:
    string_values = series.fillna("").astype(str).str.strip()
    normalized_parentheses = string_values.str.replace(
        r"^\((.*)\)$", r"-\1", regex=True
    )
    cleaned = normalized_parentheses.str.replace(",", "", regex=False).str.replace(
        r"[^\d.\-]", "", regex=True
    )
    return pd.to_numeric(cleaned, errors="coerce")


def normalize_transaction_type(raw_value: Any, amount: float) -> str:
    text = str(raw_value or "").strip().upper()

    if text in {"CR", "CREDIT", "C"}:
        return "CREDIT"
    if text in {"DR", "DEBIT", "D"}:
        return "DEBIT"

    return "CREDIT" if amount >= 0 else "DEBIT"


def categorize_description(description: str) -> str:
    normalized_description = description.upper()

    for category, keywords in CATEGORY_RULES:
        if any(keyword in normalized_description for keyword in keywords):
            return category

    return "Miscellaneous"


def build_summary(transactions: pd.DataFrame) -> dict[str, Any]:
    debit_mask = transactions["transaction_type"] == "DEBIT"
    credit_mask = transactions["transaction_type"] == "CREDIT"

    total_debit = float(transactions.loc[debit_mask, "amount"].sum())
    total_credit = float(transactions.loc[credit_mask, "amount"].sum())

    categories: dict[str, float] = {}
    for category, value in transactions.loc[debit_mask, "amount"].groupby(
        transactions.loc[debit_mask, "category"], sort=False,
    ):
        categories[str(category)] = float(value.sum())

    return {
        "total_debit": total_debit,
        "total_credit": total_credit,
        "categories": categories,
        "count": int(len(transactions)),
    }


def build_tax_prompt(summary: dict[str, Any]) -> str:
    total_debit = summary.get("total_debit", 0)
    total_credit = summary.get("total_credit", 0)
    categories = summary.get("categories", {})
    savings = total_credit - total_debit
    cat_summary = ", ".join(
        f"{key}: ₹{value:.0f}" for key, value in categories.items()
    )

    return (
        f"You are a certified Indian tax advisor. Analyse this spending summary and return EXACTLY this JSON structure:\n"
        f"{{ \"insights\": [{{ \"title\": \"...\", \"body\": \"...\" }}] }}\n"
        f"Spend: ₹{total_debit:.0f}, Income: ₹{total_credit:.0f}, Savings: ₹{savings:.0f}. Breakdown: {cat_summary}"
    )


def build_invest_prompt(summary: dict[str, Any]) -> str:
    total_debit = summary.get("total_debit", 0)
    total_credit = summary.get("total_credit", 0)
    categories = summary.get("categories", {})
    surplus = total_credit - total_debit
    cat_summary = ", ".join(
        f"{key}: ₹{value:.0f}" for key, value in categories.items()
    )

    return (
        f"You are a certified Indian financial planner. Analyse this spending data and return EXACTLY this JSON structure:\n"
        f"{{ \"recommendations\": [{{ \"title\": \"...\", \"description\": \"...\" }}] }}\n"
        f"Spend: ₹{total_debit:.0f}, Income: ₹{total_credit:.0f}, Surplus: ₹{surplus:.0f}. Breakdown: {cat_summary}"
    )


def safe_parse(raw: str, fallback: dict[str, Any]) -> dict[str, Any]:
    try:
        return json.loads(raw)
    except Exception:
        return fallback


def truncate_at_sentence(text: str, max_chars: int) -> str:
    compact = " ".join((text or "").split())
    if len(compact) <= max_chars:
        return compact

    shortened = compact[:max_chars]
    last_boundary = max(
        shortened.rfind("."),
        shortened.rfind("!"),
        shortened.rfind("?"),
    )
    if last_boundary >= int(max_chars * 0.6):
        return shortened[: last_boundary + 1].strip()

    return shortened.rstrip() + "..."


def build_chat_context(history: list[ChatHistoryItem], message: str) -> str:
    recent = history[-8:]
    history_lines = [f"{item.role}: {item.content.strip()}" for item in recent]
    history_block = "\n".join(history_lines) if history_lines else "No prior context."
    return (
        "Conversation context (oldest to latest):\n"
        f"{history_block}\n\n"
        f"Latest user message:\nuser: {message.strip()}"
    )


def read_transaction_csv(file_bytes: bytes) -> pd.DataFrame:
    try:
        dataframe = pd.read_csv(BytesIO(file_bytes))
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Unable to parse the uploaded CSV file.",
        ) from exc

    if dataframe.empty:
        raise HTTPException(status_code=400, detail="The uploaded CSV file is empty.")

    dataframe.columns = [normalize_column_name(column) for column in dataframe.columns]
    return dataframe


def build_transaction_dataframe(dataframe: pd.DataFrame) -> pd.DataFrame:
    date_column = find_column(dataframe.columns.tolist(), DATE_COLUMN_CANDIDATES)
    description_column = find_column(
        dataframe.columns.tolist(), DESCRIPTION_COLUMN_CANDIDATES
    )
    amount_column = find_column(dataframe.columns.tolist(), AMOUNT_COLUMN_CANDIDATES)
    type_column = find_column(dataframe.columns.tolist(), TYPE_COLUMN_CANDIDATES)
    debit_column = find_column(dataframe.columns.tolist(), DEBIT_COLUMN_CANDIDATES)
    credit_column = find_column(dataframe.columns.tolist(), CREDIT_COLUMN_CANDIDATES)

    if not date_column or not description_column:
        raise HTTPException(
            status_code=400,
            detail="CSV must contain recognizable date and description columns.",
        )

    if not amount_column and not (debit_column or credit_column):
        raise HTTPException(
            status_code=400,
            detail="CSV must contain an amount column or debit/credit columns.",
        )

    parsed_dates = pd.to_datetime(
        dataframe[date_column], errors="coerce", dayfirst=True
    )
    descriptions = dataframe[description_column].fillna("").astype(str).str.strip()

    if amount_column:
        signed_amounts = parse_numeric_series(dataframe[amount_column])
    else:
        debit_amounts = (
            parse_numeric_series(dataframe[debit_column])
            if debit_column
            else pd.Series(0, index=dataframe.index, dtype="float64")
        )
        credit_amounts = (
            parse_numeric_series(dataframe[credit_column])
            if credit_column
            else pd.Series(0, index=dataframe.index, dtype="float64")
        )

        signed_amounts = credit_amounts.fillna(0) - debit_amounts.fillna(0)

    if type_column:
        transaction_types = dataframe.apply(
            lambda row: normalize_transaction_type(
                row[type_column], float(signed_amounts.loc[row.name] or 0)
            ),
            axis=1,
        )
    else:
        transaction_types = signed_amounts.apply(
            lambda amount: "CREDIT" if pd.notna(amount) and amount >= 0 else "DEBIT"
        )

    cleaned = pd.DataFrame(
        {
            "transaction_date": parsed_dates.dt.strftime("%Y-%m-%d"),
            "description": descriptions,
            "amount": signed_amounts.abs().round(2),
            "transaction_type": transaction_types,
        }
    )

    cleaned = cleaned.dropna(subset=["transaction_date", "amount"])
    cleaned = cleaned[cleaned["description"] != ""].copy()

    if cleaned.empty:
        raise HTTPException(
            status_code=400,
            detail="No valid transaction rows were found after cleaning the CSV.",
        )

    cleaned["category"] = cleaned["description"].apply(categorize_description)

    return cleaned.reset_index(drop=True)


def serialize_transactions(dataframe: pd.DataFrame) -> list[dict[str, Any]]:
    transactions: list[dict[str, Any]] = []

    for index, row in dataframe.iterrows():
        stable_key = (
            f"{row['transaction_date']}|{row['description']}|"
            f"{row['amount']:.2f}|{row['transaction_type']}|{index}"
        )
        transaction_id = str(uuid5(NAMESPACE_URL, stable_key))

        transactions.append(
            {
                "id": transaction_id,
                "user_id": None,
                "transaction_date": row["transaction_date"],
                "description": row["description"],
                "amount": float(row["amount"]),
                "category": row["category"],
                "transaction_type": row["transaction_type"],
            }
        )

    return transactions


def calculate_credit_risk(annual_income: float, total_debt: float) -> dict[str, Any]:
    if annual_income <= 0:
        raise HTTPException(
            status_code=400, detail="annual_income must be greater than zero."
        )

    if total_debt < 0:
        raise HTTPException(status_code=400, detail="total_debt cannot be negative.")

    dti = total_debt / annual_income

    if dti <= 0.20:
        risk_score = 15.0
        default_probability = 0.05
        status = "Low"
    elif dti >= 0.45:
        risk_score = 85.0
        default_probability = 0.75
        status = "High"
    else:
        ratio = (dti - 0.20) / (0.45 - 0.20)
        risk_score = 15.0 + ratio * (85.0 - 15.0)
        default_probability = 0.05 + ratio * (0.75 - 0.05)
        status = "Medium"

    return {
        "risk_score": round(risk_score, 2),
        "default_probability": round(default_probability, 4),
        "status": status,
    }


def generate_gemini_response(system_instruction: str, message: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return (
            f"You asked about: {message}. "
            "To provide a real answer, please add GEMINI_API_KEY to your backend .env file."
        )

    try:
        client = genai.Client(api_key=api_key)
        chat = client.chats.create(
            model="gemini-2.5-flash",
            config={"temperature": 0.2},
            history=[
                types.Content(
                    role="model",
                    parts=[types.Part(text=system_instruction)],
                ),
            ],
        )
        response = chat.send_message(types.Part(text=message))
        return response.text
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"The AI assistant could not generate a response right now: {str(exc)}",
        )


def generate_chat_reply(message: str, history: list[ChatHistoryItem]) -> str:
    system_instruction = (
        "You are an educational and empathetic finance assistant for EveryRupee. "
        "Answer clearly and keep it crisp. Default to 3-5 short sentences or up to 5 concise bullet points. "
        "Keep total response under 90 words unless the user explicitly asks for more detail. "
        "Use recent conversation context so your reply follows previous user instructions. "
        "Provide supportive, reassuring guidance. You MUST NEVER ask for, infer, or store any personal sensitive financial data "
        "like account numbers or passwords. If a user tries to share a bank statement or specific "
        "financial details with you, politely stop them and ask for consent, explaining privacy risks. "
        "Remind them to use the secure, deterministic dashboard features for exact calculations. "
        "Focus on taxes, SIPs, credit risk, investing, and general financial wellbeing."
    )
    reply = generate_gemini_response(system_instruction, build_chat_context(history, message))
    return truncate_at_sentence(reply, max_chars=520)


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    return {"status": "EveryRupee Engine Active"}


@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)) -> dict[str, str]:
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    file_hash = hashlib.sha256(file_bytes).hexdigest()
    blockchain_tx_id = f"0x{secrets.token_hex(32)}"

    return {
        "file_hash": file_hash,
        "blockchain_tx_id": blockchain_tx_id,
    }


@app.post("/api/parse-transactions")
async def parse_transactions(file: UploadFile = File(...)) -> list[dict[str, Any]]:
    ensure_csv_upload(file)

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

    raw_dataframe = read_transaction_csv(file_bytes)
    cleaned_dataframe = build_transaction_dataframe(raw_dataframe)

    return serialize_transactions(cleaned_dataframe)


@app.post("/api/calculate-risk")
async def calculate_risk(payload: CreditRiskRequest) -> dict[str, Any]:
    return calculate_credit_risk(
        annual_income=payload.annual_income,
        total_debt=payload.total_debt,
    )


@app.post("/api/chat")
async def chat(payload: ChatRequest) -> dict[str, str]:
    return {
        "reply": generate_chat_reply(
            payload.message.strip(),
            payload.history,
        )
    }


@app.post("/api/tax-insights")
async def tax_insights(payload: SummaryRequest) -> dict[str, Any]:
    summary = {
        "total_debit": payload.total_debit,
        "total_credit": payload.total_credit,
        "categories": payload.categories,
        "count": payload.count,
    }
    prompt = build_tax_prompt(summary)
    raw_response = generate_gemini_response(
        "You are a certified Indian tax advisor. Keep insights short and practical. "
        "Return exactly 3 insights; each insight body must be <= 160 characters.",
        prompt,
    )
    parsed = safe_parse(raw_response, {"insights": []})
    for insight in parsed.get("insights", []):
        if isinstance(insight, dict) and "body" in insight:
            insight["body"] = truncate_at_sentence(str(insight["body"]), 180)
    return parsed


@app.post("/api/investment-suggestions")
async def investment_suggestions(payload: SummaryRequest) -> dict[str, Any]:
    summary = {
        "total_debit": payload.total_debit,
        "total_credit": payload.total_credit,
        "categories": payload.categories,
        "count": payload.count,
    }
    prompt = build_invest_prompt(summary)
    raw_response = generate_gemini_response(
        "You are a certified Indian financial planner. Keep suggestions short and practical. "
        "Return exactly 3 recommendations; each description must be <= 160 characters.",
        prompt,
    )
    parsed = safe_parse(raw_response, {"recommendations": []})
    for recommendation in parsed.get("recommendations", []):
        if isinstance(recommendation, dict) and "description" in recommendation:
            recommendation["description"] = truncate_at_sentence(
                str(recommendation["description"]), 180
            )
    return parsed


@app.get("/api/price/{symbol}")
async def get_price(symbol: str) -> dict[str, Any]:
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol.upper()}.NS"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read())
            price = data['chart']['result'][0]['meta']['regularMarketPrice']
            return {"price": float(price), "isLive": True}
    except Exception as e:
        return {"price": 100.0, "isLive": False, "error": str(e)}


class PortfolioInsightsRequest(BaseModel):
    portfolio_data: List[dict[str, Any]]
    summary: dict[str, Any]


@app.post("/api/portfolio-insights")
async def portfolio_insights(payload: PortfolioInsightsRequest) -> dict[str, Any]:
    prompt = f"""
You are a professional financial advisor at a premium wealth management firm.
Write a concise, human-like portfolio analysis. Your tone should feel like a personal wealth manager — clear, warm, and insightful.
Keep this very crisp:
- 1-2 short bullet points per section
- maximum 18 words per bullet
- maximum 180 words total

Portfolio JSON:
{json.dumps(payload.portfolio_data)}

Summary:
{json.dumps(payload.summary)}

Write these sections with the exact headings shown:
## Performance Summary
## Risk Analysis
## Diversification Insights
## Strengths
## Areas to Watch
## Actionable Recommendations
## Closing Note
"""
    raw_response = generate_gemini_response(
        "You are an expert Indian wealth manager.",
        prompt,
    )
    return {"analysis": truncate_at_sentence(raw_response, max_chars=1400)}
