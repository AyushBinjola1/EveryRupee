export interface UploadHashResponse {
  file_hash: string;
  blockchain_tx_id: string;
}

export interface ParsedTransactionPayload {
  id: string;
  user_id: string | null;
  transaction_date: string;
  description: string;
  amount: number;
  category: string;
  transaction_type: "CREDIT" | "DEBIT";
}

export interface CreditRiskResponse {
  risk_score: number;
  default_probability: number;
  status: "Low" | "Medium" | "High";
}

export interface TransactionSummaryPayload {
  total_debit: number;
  total_credit: number;
  categories: Record<string, number>;
  count: number;
}

export interface TaxInsight {
  title: string;
  body: string;
}

export interface TaxInsightsResponse {
  insights: TaxInsight[];
}

export interface InvestmentRecommendation {
  title: string;
  description: string;
}

export interface InvestmentSuggestionsResponse {
  recommendations: InvestmentRecommendation[];
}

export interface ChatResponse {
  reply: string;
}

export interface ChatHistoryItemPayload {
  role: "user" | "assistant";
  content: string;
}

export interface FetchPriceResponse {
  price: number;
  isLive: boolean;
  error?: string;
}

export interface PortfolioInsightsPayload {
  portfolio_data: Record<string, any>[];
  summary: Record<string, any>;
}

export interface PortfolioInsightsResponse {
  analysis: string;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "The EveryRupee engine request failed.";

    try {
      const payload = (await response.json()) as { detail?: string };
      if (payload.detail) {
        message = payload.detail;
      }
    } catch {
      message = response.statusText || message;
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function uploadDocumentForHash(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${apiBaseUrl}/api/upload`, {
    method: "POST",
    body: formData,
  });

  return handleApiResponse<UploadHashResponse>(response);
}

export async function parseTransactionsFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${apiBaseUrl}/api/parse-transactions`, {
    method: "POST",
    body: formData,
  });

  return handleApiResponse<ParsedTransactionPayload[]>(response);
}

export async function requestCreditRisk(input: {
  annual_income: number;
  total_debt: number;
}) {
  const response = await fetch(`${apiBaseUrl}/api/calculate-risk`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return handleApiResponse<CreditRiskResponse>(response);
}

export async function requestTaxInsights(
  summary: TransactionSummaryPayload,
) {
  const response = await fetch(`${apiBaseUrl}/api/tax-insights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(summary),
  });

  return handleApiResponse<TaxInsightsResponse>(response);
}

export async function requestInvestmentSuggestions(
  summary: TransactionSummaryPayload,
) {
  const response = await fetch(`${apiBaseUrl}/api/investment-suggestions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(summary),
  });

  return handleApiResponse<InvestmentSuggestionsResponse>(response);
}

export async function requestChatReply(
  message: string,
  history: ChatHistoryItemPayload[] = [],
) {
  const response = await fetch(`${apiBaseUrl}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message, history }),
  });

  return handleApiResponse<ChatResponse>(response);
}

export async function fetchLivePrice(symbol: string) {
  const response = await fetch(`${apiBaseUrl}/api/price/${encodeURIComponent(symbol)}`);
  return handleApiResponse<FetchPriceResponse>(response);
}

export async function requestPortfolioInsights(payload: PortfolioInsightsPayload) {
  const response = await fetch(`${apiBaseUrl}/api/portfolio-insights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleApiResponse<PortfolioInsightsResponse>(response);
}
