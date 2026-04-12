import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BadgeIndianRupee,
  BookOpen,
  CalendarRange,
  Download,
  FileSpreadsheet,
  LayoutGrid,
  LineChart as LineChartIcon,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import * as XLSX from "xlsx";
import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { AIChatbot } from "@/components/ai-chatbot";
import {
  DashboardAppShell,
  type DashboardNavItem,
} from "@/components/app/dashboard-app-shell";
import { StatTile } from "@/components/app/stat-tile";
import { CashflowBuilder } from "@/components/calculators/cashflow-builder";
import { CalculatorModal } from "@/components/calculators/calculator-modal";
import { EmiCalculator } from "@/components/calculators/emi-calculator";
import { GoalPlanner } from "@/components/calculators/goal-planner";
import { GstTaxTool } from "@/components/calculators/gst-tax-tool";
import { InsuranceMapper } from "@/components/calculators/insurance-mapper";
import { InvestmentStack } from "@/components/calculators/investment-stack";
import { RetirementCalculator } from "@/components/calculators/retirement-calculator";
import { SipCalculator } from "@/components/calculators/sip-calculator";
import { TaxRegimeComparator } from "@/components/calculators/tax-regime-comparator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  parseTransactionsFile,
  requestCreditRisk,
  requestTaxInsights,
  requestInvestmentSuggestions,
  fetchLivePrice,
  requestPortfolioInsights,
  type CreditRiskResponse,
  type InvestmentRecommendation,
  type TaxInsight,
  type TransactionSummaryPayload,
  uploadDocumentForHash,
} from "@/lib/api";
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
} from "@/lib/formatters";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type {
  RetailProfile,
  RetailTransaction,
  TableInsert,
} from "@/types/database.types";

interface PortfolioStock {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  isLive: boolean;
}

const RETAIL_NAV: DashboardNavItem[] = [
  { href: "#overview", label: "Overview" },
  { href: "#statement", label: "Statement upload" },
  { href: "#credit", label: "Credit health" },
  { href: "#analytics", label: "Spending analytics" },
  { href: "#activity", label: "Activity" },
  { href: "#tools", label: "Calculators" },
];

const chartColors = [
  "hsl(var(--chart-2))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-1))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-2))",
];

const DEMO_RETAIL_PROFILE = {
  annual_income: 1_250_000,
  target_retirement_age: 60,
};

const DEMO_TAX_INSIGHTS: TaxInsight[] = [
  {
    title: "Standard deduction leveraged",
    body: "Your income and spending profile is best served by the standard deduction this year. Keep accurate expense categories for any future business or rental claims.",
  },
  {
    title: "Health insurance top-up suggestion",
    body: "Medical expenses remain modest, but a top-up health plan can protect your savings against a larger hospital bill and improve overall tax planning.",
  },
  {
    title: "Home loan interest note",
    body: "Your rent and monthly liabilities make a home loan EMI feasible; if you take one, interest deduction can lower taxable income in the next assessment year.",
  },
];

const DEMO_INVESTMENT_RECOMMENDATIONS: InvestmentRecommendation[] = [
  {
    title: "Increase monthly SIP exposure",
    description: "Your surplus can support a structured SIP into large-cap equity funds while still preserving liquidity for monthly expenses.",
  },
  {
    title: "Build an emergency reserve",
    description: "Keep 3–4 months of expenses in a liquid savings or ultra-short debt fund before allocating more to equity.",
  },
  {
    title: "Use recurring deposit discipline",
    description: "A recurring deposit can help balance cash flow and provide a stable return as you accumulate the next round of investment capital.",
  },
];

const DEMO_RETAIL_TRANSACTIONS: RetailTransaction[] = [
  {
    id: "demo-1",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-01",
    description: "Salary credit - Acme Corp",
    amount: "120000.00",
    category: "Income",
    transaction_type: "CREDIT",
  },
  {
    id: "demo-2",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-03",
    description: "Monthly rent - Park View Apartments",
    amount: "35000.00",
    category: "Housing",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-3",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-04",
    description: "Grocery shopping - BigBasket",
    amount: "2899.50",
    category: "Food",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-4",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-05",
    description: "Electricity bill - BSES Rajdhani",
    amount: "1870.00",
    category: "Utilities",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-5",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-06",
    description: "Phone bill - Jio",
    amount: "549.00",
    category: "Utilities",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-6",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-07",
    description: "Zomato order - The Hungry Chef",
    amount: "1450.00",
    category: "Food",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-7",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-08",
    description: "Netflix subscription - Premium",
    amount: "799.00",
    category: "Entertainment",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-8",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-09",
    description: "Uber ride - airport transfer",
    amount: "620.00",
    category: "Transport",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-9",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-10",
    description: "Health insurance premium - MediCare",
    amount: "1999.00",
    category: "Insurance",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-10",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-11",
    description: "Amazon shopping - electronics",
    amount: "2199.00",
    category: "Shopping",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-11",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-12",
    description: "Mutual fund SIP - Axis Long Term",
    amount: "5000.00",
    category: "Investment",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-12",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-13",
    description: "Grocery shopping - Nature's Basket",
    amount: "1620.75",
    category: "Food",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-13",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-14",
    description: "Cafe lunch - Coffee Bean & Tea Leaf",
    amount: "825.20",
    category: "Food",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-14",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-15",
    description: "Annual tax advisory fee - FinEdge",
    amount: "4500.00",
    category: "Services",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-15",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-16",
    description: "Personal loan EMI - HDFC Bank",
    amount: "26500.00",
    category: "Debt",
    transaction_type: "DEBIT",
  },
  {
    id: "demo-16",
    user_id: "00000000-0000-0000-0000-000000000001",
    transaction_date: "2026-03-17",
    description: "Salary credit - Acme Corp",
    amount: "120000.00",
    category: "Income",
    transaction_type: "CREDIT",
  },
];

function toNumber(value: string | null | undefined) {
  return Number.parseFloat(value ?? "0") || 0;
}

async function fetchRetailProfile(userId: string) {
  const { data, error } = await supabase
    .from("retail_profiles")
    .select("user_id, annual_income, target_retirement_age")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as RetailProfile | null;
}

async function fetchRetailTransactions(userId: string) {
  const { data, error } = await supabase
    .from("retail_transactions")
    .select(
      "id, user_id, transaction_date, description, amount, category, transaction_type",
    )
    .eq("user_id", userId)
    .order("transaction_date", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as RetailTransaction[];
}

function riskTone(status: CreditRiskResponse["status"] | undefined) {
  switch (status) {
    case "Low":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-500";
    case "Medium":
      return "border-amber-500/30 bg-amber-500/10 text-amber-500";
    case "High":
      return "border-rose-500/30 bg-rose-500/10 text-rose-500";
    default:
      return "border-border bg-background/60 text-muted-foreground";
  }
}

function formatChartValue(value: unknown) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return formatCurrency(Number(normalized ?? 0));
}

export function RetailDashboard() {
  const { profile, devBypassActive } = useAuth();
  const queryClient = useQueryClient();
  const [lastUpload, setLastUpload] = useState<{
    fileName: string;
    fileHash: string;
    blockchainTxId: string;
    count: number;
  } | null>(null);

  const retailProfileQuery = useQuery({
    queryKey: ["retail-profile", profile?.id],
    enabled: Boolean(profile?.id) && !devBypassActive,
    queryFn: () => fetchRetailProfile(profile!.id),
  });

  const transactionsQuery = useQuery({
    queryKey: ["retail-transactions", profile?.id],
    enabled: Boolean(profile?.id) && !devBypassActive,
    queryFn: () => fetchRetailTransactions(profile!.id),
  });

  const normalizedTransactions = useMemo(
    () =>
      ((devBypassActive ? DEMO_RETAIL_TRANSACTIONS : transactionsQuery.data) ?? []).map(
        (transaction) => ({
          ...transaction,
          amountValue: toNumber(transaction.amount),
        }),
      ),
    [transactionsQuery.data, devBypassActive],
  );

  const debitTransactions = useMemo(
    () =>
      normalizedTransactions.filter(
        (transaction) => transaction.transaction_type === "DEBIT",
      ),
    [normalizedTransactions],
  );

  const totalSpend = useMemo(
    () =>
      debitTransactions.reduce(
        (sum, transaction) => sum + transaction.amountValue,
        0,
      ),
    [debitTransactions],
  );

  const annualIncome = devBypassActive
    ? DEMO_RETAIL_PROFILE.annual_income
    : toNumber(retailProfileQuery.data?.annual_income);

  const categoryData = useMemo(() => {
    const totals = debitTransactions.reduce<Record<string, number>>(
      (accumulator, transaction) => {
        const category = transaction.category || "Miscellaneous";
        accumulator[category] = (accumulator[category] ?? 0) + transaction.amountValue;
        return accumulator;
      },
      {},
    );

    return Object.entries(totals)
      .map(([name, value], index) => ({
        name,
        value,
        fill: chartColors[index % chartColors.length],
      }))
      .sort((left, right) => right.value - left.value);
  }, [debitTransactions]);

  const trendData = useMemo(() => {
    const totals = debitTransactions.reduce<Record<string, number>>(
      (accumulator, transaction) => {
        accumulator[transaction.transaction_date] =
          (accumulator[transaction.transaction_date] ?? 0) + transaction.amountValue;
        return accumulator;
      },
      {},
    );

    return Object.entries(totals)
      .map(([date, amount]) => ({
        date,
        amount,
        label: new Date(date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
      }))
      .sort((left, right) => left.date.localeCompare(right.date));
  }, [debitTransactions]);

  const topCategory = categoryData[0];
  const khataBalance = 4500; // Fake example outstanding amount for Khata

  const transactionSummary = useMemo<TransactionSummaryPayload>(() => {
    const totalCredit = normalizedTransactions
      .filter((transaction) => transaction.transaction_type === "CREDIT")
      .reduce((sum, transaction) => sum + transaction.amountValue, 0);

    const totalDebit = debitTransactions.reduce(
      (sum, transaction) => sum + transaction.amountValue,
      0,
    );

    const categories = debitTransactions.reduce<Record<string, number>>(
      (summary, transaction) => {
        const category = transaction.category || "Miscellaneous";
        summary[category] = (summary[category] ?? 0) + transaction.amountValue;
        return summary;
      },
      {},
    );

    return {
      total_debit: totalDebit,
      total_credit: totalCredit,
      categories,
      count: normalizedTransactions.length,
    };
  }, [debitTransactions, normalizedTransactions]);

  const [taxInsights, setTaxInsights] = useState<TaxInsight[] | null>(null);
  const [investmentRecommendations, setInvestmentRecommendations] = useState<
    InvestmentRecommendation[] | null
  >(null);
  const [insightLoading, setInsightLoading] = useState(false);

  const [portfolio, setPortfolio] = useState<PortfolioStock[]>([]);
  const [portfolioInsights, setPortfolioInsights] = useState<string | null>(null);
  const [loadingPortfolioInsights, setLoadingPortfolioInsights] = useState(false);
  const [parsingPortfolio, setParsingPortfolio] = useState(false);
  const [annualIncomeInput, setAnnualIncomeInput] = useState("");

  useEffect(() => {
    if (devBypassActive) {
      setAnnualIncomeInput(String(DEMO_RETAIL_PROFILE.annual_income));
      return;
    }

    const existingIncome = toNumber(retailProfileQuery.data?.annual_income);
    setAnnualIncomeInput(existingIncome > 0 ? String(Math.round(existingIncome)) : "");
  }, [retailProfileQuery.data?.annual_income, devBypassActive]);

  const riskQuery = useQuery({
    queryKey: ["credit-risk", profile?.id, annualIncome, totalSpend],
    enabled: Boolean(profile?.id) && annualIncome > 0,
    queryFn: () =>
      requestCreditRisk({
        annual_income: annualIncome,
        total_debt: totalSpend,
      }),
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!profile?.id) {
        throw new Error("You need to be signed in before uploading a statement.");
      }

      const hashResult = await uploadDocumentForHash(file);
      toast.success("Document Hashed on Blockchain", {
        description: `${hashResult.blockchain_tx_id.slice(0, 18)}...`,
      });

      const parsedTransactions = await parseTransactionsFile(file);
      const rows: TableInsert<"retail_transactions">[] = parsedTransactions.map(
        (transaction) => ({
          id: transaction.id,
          user_id: profile.id,
          transaction_date: transaction.transaction_date,
          description: transaction.description,
          amount: transaction.amount.toFixed(2),
          category: transaction.category,
          transaction_type: transaction.transaction_type,
        }),
      );

      const { error } = await supabase.from("retail_transactions").upsert(rows, {
        onConflict: "id",
        ignoreDuplicates: false,
      });

      if (error) {
        throw new Error(error.message);
      }

      return {
        fileName: file.name,
        fileHash: hashResult.file_hash,
        blockchainTxId: hashResult.blockchain_tx_id,
        count: rows.length,
      };
    },
  });

  const saveIncomeMutation = useMutation({
    mutationFn: async (incomeValue: number) => {
      if (!profile?.id) {
        throw new Error("Sign in first to update annual income.");
      }

      const payload: TableInsert<"retail_profiles"> = {
        user_id: profile.id,
        annual_income: incomeValue.toFixed(2),
      };

      const { error } = await supabase.from("retail_profiles").upsert(payload, {
        onConflict: "user_id",
        ignoreDuplicates: false,
      });

      if (error) {
        throw new Error(error.message);
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["retail-profile", profile?.id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["credit-risk", profile?.id],
        }),
      ]);
      toast.success("Annual income updated.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Unable to save annual income.",
      );
    },
  });

  async function handleStatementSelection(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Only CSV statements are supported in this upload flow.");
      event.target.value = "";
      return;
    }

    const loadingToast = toast.loading("Analyzing Statement...");

    try {
      const result = await uploadMutation.mutateAsync(file);
      setLastUpload(result);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["retail-transactions", profile?.id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["credit-risk", profile?.id],
        }),
      ]);

      toast.dismiss(loadingToast);
      toast.success("Dashboard Updated!", {
        description: `${result.count} categorized transactions synced from ${result.fileName}.`,
      });
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(
        error instanceof Error
          ? error.message
          : "The statement could not be processed.",
      );
    } finally {
      event.target.value = "";
    }
  }

  async function handleGenerateTaxInsights() {
    if (!transactionSummary.count) {
      toast.error("Upload a statement first to generate insights.");
      return;
    }

    if (devBypassActive) {
      setInsightLoading(true);
      setTaxInsights(null);

      await new Promise((resolve) => setTimeout(resolve, 300));
      setTaxInsights(DEMO_TAX_INSIGHTS);
      setInsightLoading(false);
      return;
    }

    setInsightLoading(true);
    setTaxInsights(null);

    try {
      const response = await requestTaxInsights(transactionSummary);
      setTaxInsights(response.insights ?? []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to generate tax insights right now.",
      );
    } finally {
      setInsightLoading(false);
    }
  }

  async function handleSaveAnnualIncome() {
    if (devBypassActive) {
      toast.message("Dev preview mode uses sample income and cannot be edited.");
      return;
    }

    const sanitized = annualIncomeInput.replace(/,/g, "").trim();
    const parsed = Number(sanitized);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      toast.error("Enter a valid annual income greater than 0.");
      return;
    }

    await saveIncomeMutation.mutateAsync(parsed);
  }

  async function handlePortfolioUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setParsingPortfolio(true);
    setPortfolioInsights(null);
    const loadingToast = toast.loading("Parsing portfolio & fetching live prices...");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const json = XLSX.utils.sheet_to_json<any>(worksheet);

      const parsedStocks: PortfolioStock[] = [];

      for (const row of json) {
        const symbolRaw = row["Tradingsymbol"] || row["Symbol"] || row["Instrument"];
        const qtyRaw = row["Quantity"] || row["Qty"];
        const priceRaw = row["Average Price"] || row["Avg. cost"] || row["Buy Price"] || row["Average cost"];

        if (!symbolRaw || !qtyRaw || !priceRaw) continue;

        const symbol = String(symbolRaw).trim().toUpperCase();
        const quantity = parseFloat(qtyRaw);
        const buyPrice = parseFloat(priceRaw);

        if (isNaN(quantity) || isNaN(buyPrice)) continue;

        try {
          const priceData = await fetchLivePrice(symbol);
          parsedStocks.push({
            id: `stock-${Date.now()}-${symbol}`,
            symbol,
            name: symbol,
            quantity,
            buyPrice,
            currentPrice: priceData.price,
            isLive: priceData.isLive,
          });
        } catch (e) {
          console.error("Failed to fetch price for", symbol, e);
          parsedStocks.push({
            id: `stock-${Date.now()}-${symbol}`,
            symbol,
            name: symbol,
            quantity,
            buyPrice,
            currentPrice: buyPrice,
            isLive: false,
          });
        }
      }

      setPortfolio(parsedStocks);

      if (parsedStocks.length > 0) {
        toast.success(`Imported ${parsedStocks.length} positions successfully.`);
      } else {
        toast.error("No valid positions found in the uploaded file.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to parse the Excel file.");
    } finally {
      toast.dismiss(loadingToast);
      setParsingPortfolio(false);
      event.target.value = "";
    }
  }

  async function handleGeneratePortfolioInsights() {
    if (portfolio.length === 0) return;
    setLoadingPortfolioInsights(true);

    let totalInvested = 0;
    let totalValue = 0;

    for (const stock of portfolio) {
      totalInvested += stock.quantity * stock.buyPrice;
      totalValue += stock.quantity * stock.currentPrice;
    }
    const totalPL = totalValue - totalInvested;
    const totalPLPct = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;

    const sorted = [...portfolio].sort((a, b) =>
      ((b.currentPrice - b.buyPrice) / b.buyPrice) - ((a.currentPrice - a.buyPrice) / a.buyPrice)
    );

    const summary = {
      totalInvested,
      totalValue,
      totalPL,
      totalPLPct,
      bestStock: sorted[0]?.symbol,
      worstStock: sorted[sorted.length - 1]?.symbol,
      healthScore: 85
    };

    try {
      const response = await requestPortfolioInsights({
        portfolio_data: portfolio.map(s => ({
          symbol: s.symbol,
          qty: s.quantity,
          buyPrice: s.buyPrice,
          currentPrice: s.currentPrice,
          plPct: ((s.currentPrice - s.buyPrice) / s.buyPrice) * 100
        })),
        summary
      });
      setPortfolioInsights(response.analysis);
      toast.success("AI Portfolio Insights generated.");
    } catch (e) {
      toast.error("Failed to generate insights.");
    } finally {
      setLoadingPortfolioInsights(false);
    }
  }

  async function handleGenerateInvestmentRecommendations() {
    if (!transactionSummary.count) {
      toast.error("Upload a statement first to generate recommendations.");
      return;
    }

    if (devBypassActive) {
      setInsightLoading(true);
      setInvestmentRecommendations(null);

      await new Promise((resolve) => setTimeout(resolve, 300));
      setInvestmentRecommendations(DEMO_INVESTMENT_RECOMMENDATIONS);
      setInsightLoading(false);
      return;
    }

    setInsightLoading(true);
    setInvestmentRecommendations(null);

    try {
      const response = await requestInvestmentSuggestions(transactionSummary);
      setInvestmentRecommendations(response.recommendations ?? []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to generate investment recommendations right now.",
      );
    } finally {
      setInsightLoading(false);
    }
  }

  const riskGaugeData = [
    {
      name: "risk",
      value: riskQuery.data?.risk_score ?? 0,
      fill:
        riskQuery.data?.status === "Low"
          ? "hsl(var(--chart-2))"
          : riskQuery.data?.status === "Medium"
            ? "hsl(var(--chart-4))"
            : "hsl(var(--chart-5))",
    },
  ];

  return (
    <>
      <DashboardAppShell
        description="Upload a statement, let the deterministic engine classify every row, and watch your spending map, risk posture, and calculators update in one place."
        navItems={RETAIL_NAV}
        productBadge={
          <Badge
            className="gap-2 border-primary/25 bg-primary/5 px-4 py-2 text-[13px] font-medium"
            variant="outline"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            Retail intelligence cockpit
          </Badge>
        }
        title="Retail command center"
      >
        <div className="grid gap-6 xl:grid-cols-[1.45fr_0.55fr]">
          <section className="space-y-6">
            <div
              className="grid scroll-mt-28 gap-4 md:grid-cols-2 xl:grid-cols-4"
              id="overview"
            >
              <StatTile
                icon={<BadgeIndianRupee className="h-5 w-5" />}
                label="Annual income snapshot"
                value={
                  annualIncome > 0
                    ? formatCompactCurrency(annualIncome)
                    : "Awaiting profile data"
                }
                variant="emphasis"
              />
              <StatTile
                icon={<TrendingDown className="h-5 w-5 text-rose-500" />}
                label="Total debits parsed"
                value={formatCompactCurrency(totalSpend)}
              />
              <StatTile
                icon={<FileSpreadsheet className="h-5 w-5 text-chart-1" />}
                label="Transactions synced"
                value={normalizedTransactions.length}
              />
              <StatTile
                icon={<TrendingUp className="h-5 w-5 text-chart-4" />}
                label="Top expense theme"
                value={topCategory?.name ?? "No expense data yet"}
              />
              {khataBalance > 0 && (
                <StatTile
                  icon={<BookOpen className="h-5 w-5 text-amber-500" />}
                  label="Local Store Khata"
                  value={formatCurrency(khataBalance)}
                  variant="emphasis"
                  className="border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-card to-card ring-amber-500/20"
                />
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <Card className="scroll-mt-28 overflow-hidden" id="statement">
                <div className="h-1 bg-gradient-to-r from-primary via-chart-1 to-chart-4" />
                <CardHeader>
                  <CardTitle>Upload Statement</CardTitle>
                  <CardDescription>
                    CSV statements are hashed first, then parsed and upserted into
                    Supabase.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-3xl border border-dashed border-primary/30 bg-primary/5 p-5">
                    <Label className="mb-3 block" htmlFor="statement-upload">
                      Bank statement CSV
                    </Label>
                    <Input
                      accept=".csv,text/csv"
                      disabled={uploadMutation.isPending}
                      id="statement-upload"
                      onChange={handleStatementSelection}
                      type="file"
                    />
                    <p className="mt-3 text-sm text-muted-foreground">
                      Expected columns: date, description, amount or debit/credit.
                    </p>
                  </div>

                  {lastUpload ? (
                    <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="h-5 w-5 text-emerald-500" />
                        <p className="font-semibold">{lastUpload.fileName}</p>
                      </div>
                      <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                        <p>Transactions synced: {lastUpload.count}</p>
                        <p>Hash: {lastUpload.fileHash.slice(0, 22)}...</p>
                        <p>Blockchain TX: {lastUpload.blockchainTxId.slice(0, 22)}...</p>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card className="scroll-mt-28 overflow-hidden" id="insights">
                <div className="h-1 bg-gradient-to-r from-chart-4 via-primary to-chart-1" />
                <CardHeader>
                  <CardTitle>Statement insights</CardTitle>
                  <CardDescription>
                    Generate AI-backed tax and investment guidance from your
                    uploaded transaction history.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      disabled={insightLoading || transactionSummary.count === 0}
                      onClick={() => void handleGenerateTaxInsights()}
                      variant="default"
                    >
                      Tax insights
                    </Button>
                    <Button
                      disabled={insightLoading || transactionSummary.count === 0}
                      onClick={() => void handleGenerateInvestmentRecommendations()}
                      variant="secondary"
                    >
                      Investment suggestions
                    </Button>
                  </div>

                  {insightLoading ? (
                    <div className="rounded-3xl border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
                      Generating insights… this may take a few seconds.
                    </div>
                  ) : null}

                  {taxInsights?.length ? (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-primary">
                        Tax insights
                      </p>
                      <div className="grid gap-3">
                        {taxInsights.map((insight, index) => (
                          <div
                            className="rounded-3xl border border-border/80 bg-background/45 p-4"
                            key={`tax-${index}`}
                          >
                            <p className="font-semibold">{insight.title}</p>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {insight.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {investmentRecommendations?.length ? (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-emerald-500">
                        Investment suggestions
                      </p>
                      <div className="grid gap-3">
                        {investmentRecommendations.map((item, index) => (
                          <div
                            className="rounded-3xl border border-border/80 bg-background/45 p-4"
                            key={`investment-${index}`}
                          >
                            <p className="font-semibold">{item.title}</p>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:col-span-2 lg:grid-cols-2">
                <Card className="scroll-mt-28 overflow-hidden" id="portfolio">
                  <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-400" />
                  <CardHeader>
                    <CardTitle>Investment Portfolio</CardTitle>
                    <CardDescription>
                      Import your Zerodha holdings (Excel or CSV) to see live prices and AI-powered diversification insights. All parsing happens locally in your browser.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {portfolio.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-primary/30 bg-primary/5 p-8 text-center">
                        <div className="mb-4 rounded-full bg-primary/10 p-3 text-primary">
                          <LineChartIcon className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 font-semibold">No portfolio loaded</h3>
                        <p className="mb-6 max-w-sm text-sm text-muted-foreground">
                          Upload your holdings exported from your broker to analyze them using real-time market data.
                        </p>
                        <div className="relative">
                          <Input
                            accept=".xlsx,.xls,.csv"
                            className="absolute inset-0 z-50 h-full w-full cursor-pointer opacity-0"
                            disabled={parsingPortfolio}
                            id="portfolio-upload"
                            onChange={handlePortfolioUpload}
                            type="file"
                          />
                          <Button disabled={parsingPortfolio} variant="outline">
                            {parsingPortfolio ? (
                              <>
                                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                Parsing...
                              </>
                            ) : (
                              <>
                                <Download className="mr-2 h-4 w-4" />
                                Import Zerodha File
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Live Market Value</p>
                            <p className="text-3xl font-bold tracking-tight">
                              {formatCurrency(
                                portfolio.reduce((sum, s) => sum + s.quantity * s.currentPrice, 0)
                              )}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <div className="relative overflow-hidden rounded-md">
                              <Input
                                accept=".xlsx,.xls,.csv"
                                className="absolute inset-0 z-50 h-full w-full cursor-pointer opacity-0"
                                disabled={parsingPortfolio}
                                onChange={handlePortfolioUpload}
                                type="file"
                              />
                              <Button disabled={parsingPortfolio} variant="outline">
                                Overwrite Portfolio
                              </Button>
                            </div>
                            <Button
                              disabled={loadingPortfolioInsights}
                              onClick={() => void handleGeneratePortfolioInsights()}
                            >
                              {loadingPortfolioInsights ? (
                                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <Sparkles className="mr-2 h-4 w-4" />
                              )}
                              Generate AI Insights
                            </Button>
                          </div>
                        </div>

                        <div className="rounded-2xl border bg-card/50 overflow-hidden">
                          <div className="max-h-[300px] overflow-auto">
                            <table className="w-full text-sm">
                              <thead className="sticky top-0 bg-background/95 backdrop-blur border-b">
                                <tr className="text-muted-foreground text-left">
                                  <th className="p-3 font-medium">Symbol</th>
                                  <th className="p-3 font-medium text-right">Qty</th>
                                  <th className="p-3 font-medium text-right">Buy Avg</th>
                                  <th className="p-3 font-medium text-right">Live Price</th>
                                  <th className="p-3 font-medium text-right">P&L</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {portfolio.map((stock) => {
                                  const invested = stock.quantity * stock.buyPrice;
                                  const current = stock.quantity * stock.currentPrice;
                                  const pl = current - invested;
                                  const plPct = (pl / invested) * 100;
                                  const isProfit = pl >= 0;

                                  return (
                                    <tr key={stock.id} className="hover:bg-muted/30 transition-colors">
                                      <td className="p-3">
                                        <p className="font-semibold">{stock.symbol}</p>
                                      </td>
                                      <td className="p-3 text-right">{stock.quantity}</td>
                                      <td className="p-3 text-right">{formatCurrency(stock.buyPrice)}</td>
                                      <td className="p-3 text-right">
                                        {formatCurrency(stock.currentPrice)}
                                        {!stock.isLive && (
                                          <span className="block text-[10px] text-amber-500 font-medium tracking-tight">Est. Price</span>
                                        )}
                                      </td>
                                      <td className={`p-3 text-right font-medium ${isProfit ? "text-emerald-500" : "text-rose-500"}`}>
                                        {isProfit ? "+" : ""}{formatCurrency(pl)}
                                        <span className="block text-xs opacity-80">
                                          {isProfit ? "+" : ""}{plPct.toFixed(2)}%
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {portfolioInsights && (
                          <div className="rounded-3xl border border-border/80 bg-background/45 p-5 prose prose-invert max-w-none prose-p:text-sm prose-h2:text-lg prose-h2:text-primary prose-a:text-primary">
                            <div dangerouslySetInnerHTML={{ __html: portfolioInsights.replace(/\n\n/g, '<br/><br/>').replace(/##\s(.*?)<br\/>/g, '<h2>$1</h2>') }} />
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="scroll-mt-28" id="credit">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle>Credit Health</CardTitle>
                      <CardDescription>
                        Income from `retail_profiles` is compared against synced debit
                        volume.
                      </CardDescription>
                    </div>
                    <Badge
                      className={cn("px-4 py-1.5", riskTone(riskQuery.data?.status))}
                      variant="outline"
                    >
                      {riskQuery.data?.status ?? "Awaiting data"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                  <div className="h-[260px]">
                    {riskQuery.isLoading ? (
                      <div className="flex h-full items-center justify-center text-muted-foreground">
                        <LoaderCircle className="h-5 w-5 animate-spin" />
                      </div>
                    ) : (
                      <ResponsiveContainer height="100%" width="100%">
                        <RadialBarChart
                          barSize={18}
                          cx="50%"
                          cy="52%"
                          data={riskGaugeData}
                          endAngle={-270}
                          innerRadius="68%"
                          outerRadius="100%"
                          startAngle={90}
                        >
                          <PolarAngleAxis domain={[0, 100]} tick={false} type="number" />
                          <RadialBar
                            background={{ fill: "rgba(148, 163, 184, 0.18)" }}
                            cornerRadius={18}
                            dataKey="value"
                          />
                          <text dominantBaseline="middle" textAnchor="middle" x="50%" y="48%">
                            <tspan className="fill-foreground text-3xl font-semibold">
                              {riskQuery.data?.risk_score ?? "--"}
                            </tspan>
                            <tspan className="fill-muted-foreground text-sm" dy="24" x="50%">
                              Risk Score
                            </tspan>
                          </text>
                        </RadialBarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                  <div className="space-y-4">
                    <div className="rounded-3xl border border-border/80 bg-background/50 p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                        Annual Income
                      </p>
                      <p className="mt-3 text-2xl font-semibold">
                        {annualIncome > 0
                          ? formatCurrency(annualIncome)
                          : "Set income in retail_profiles"}
                      </p>
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <Input
                          inputMode="decimal"
                          onChange={(event) => setAnnualIncomeInput(event.target.value)}
                          placeholder="e.g. 1250000"
                          value={annualIncomeInput}
                        />
                        <Button
                          disabled={saveIncomeMutation.isPending}
                          onClick={() => void handleSaveAnnualIncome()}
                          type="button"
                          variant="secondary"
                        >
                          {saveIncomeMutation.isPending ? "Saving..." : "Save income"}
                        </Button>
                      </div>
                    </div>
                    <div className="rounded-3xl border border-border/80 bg-background/50 p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                        Total Debit Volume
                      </p>
                      <p className="mt-3 text-2xl font-semibold">
                        {formatCurrency(totalSpend)}
                      </p>
                    </div>
                    <div className="rounded-3xl border border-border/80 bg-background/50 p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                        Default Probability
                      </p>
                      <p className="mt-3 text-2xl font-semibold">
                        {riskQuery.data
                          ? formatPercent(riskQuery.data.default_probability)
                          : "--"}
                      </p>
                    </div>
                  </div>
                </CardContent>
                </Card>
              </div>
            </div>

            <div
              className="grid scroll-mt-28 gap-6 xl:grid-cols-[0.95fr_1.05fr]"
              id="analytics"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Expense Category Mix</CardTitle>
                  <CardDescription>
                    Debit transactions are grouped into deterministic spending
                    buckets.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                  <div className="h-[320px]">
                    <ResponsiveContainer height="100%" width="100%">
                      <PieChart>
                        <Pie
                          cx="50%"
                          cy="50%"
                          data={categoryData}
                          dataKey="value"
                          innerRadius={82}
                          outerRadius={122}
                          paddingAngle={3}
                        >
                          {categoryData.map((entry) => (
                            <Cell fill={entry.fill} key={entry.name} />
                          ))}
                        </Pie>
                        <Tooltip formatter={formatChartValue} />
                        <text dominantBaseline="middle" textAnchor="middle" x="50%" y="48%">
                          <tspan className="fill-foreground text-xl font-semibold">
                            {formatCompactCurrency(totalSpend)}
                          </tspan>
                          <tspan className="fill-muted-foreground text-sm" dy="22" x="50%">
                            Total spend
                          </tspan>
                        </text>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3">
                    {categoryData.length ? (
                      categoryData.map((item) => (
                        <div
                          className="flex items-center justify-between rounded-2xl border border-border/80 bg-background/45 px-4 py-3"
                          key={item.name}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: item.fill }}
                            />
                            <span className="font-medium">{item.name}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {formatCurrency(item.value)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl border border-border/80 bg-background/45 p-4 text-sm text-muted-foreground">
                        Upload a statement to populate your first expense chart.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Spending Trend</CardTitle>
                  <CardDescription>
                    Daily debit totals refresh automatically after each upload.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[320px]">
                    <ResponsiveContainer height="100%" width="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid opacity={0.12} vertical={false} />
                        <XAxis axisLine={false} dataKey="label" minTickGap={24} tickLine={false} />
                        <YAxis
                          axisLine={false}
                          tickFormatter={(value) => formatCompactCurrency(Number(value))}
                          tickLine={false}
                          width={92}
                        />
                        <Tooltip
                          formatter={formatChartValue}
                          labelFormatter={(_, payload) =>
                            payload?.[0]?.payload?.date ?? "Date"
                          }
                        />
                        <Line
                          dataKey="amount"
                          dot={{ fill: "hsl(var(--chart-2))", r: 4, strokeWidth: 0 }}
                          name="Debit spend"
                          stroke="hsl(var(--chart-2))"
                          strokeWidth={3}
                          type="monotone"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="scroll-mt-28" id="activity">
              <CardHeader>
                <CardTitle>Recent Transaction Stream</CardTitle>
                <CardDescription>
                  The most recent categorized rows currently stored in Supabase.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {normalizedTransactions.slice(-6).reverse().map((transaction) => (
                  <div
                    className="flex flex-col gap-3 rounded-3xl border border-border/80 bg-background/45 p-4 sm:flex-row sm:items-center sm:justify-between"
                    key={transaction.id}
                  >
                    <div>
                      <p className="font-semibold">{transaction.description}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span>{transaction.transaction_date}</span>
                        <span>{transaction.category}</span>
                        <span>{transaction.transaction_type}</span>
                      </div>
                    </div>
                    <p className="text-lg font-semibold">
                      {formatCurrency(transaction.amountValue)}
                    </p>
                  </div>
                ))}
                {!normalizedTransactions.length ? (
                  <div className="rounded-3xl border border-border/80 bg-background/45 p-4 text-sm text-muted-foreground">
                    No transactions yet. Upload a statement to start building your
                    retail timeline.
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </section>

          <aside className="space-y-6" id="tools">
            <Card className="scroll-mt-28 overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-chart-4 via-primary to-chart-1" />
              <CardHeader>
                <CardTitle>Calculator suite</CardTitle>
                <CardDescription>
                  A launchpad into the 100+ calculator library, with each featured
                  suite now live inside a consistent modal workflow.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-3xl border border-border/80 bg-background/45 p-3">
                  <div className="mb-3 flex items-center gap-2">
                    <LayoutGrid className="h-4 w-4 text-primary" />
                    <p className="text-sm font-semibold">Calculator library</p>
                  </div>
                  <div className="space-y-2">
                    <CalculatorModal
                      description="Plan monthly investing outcomes with deterministic compounding math."
                      title="SIP Planner"
                      triggerLabel="SIP Planner"
                    >
                      <SipCalculator />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Compare old vs new tax regime outcomes using deterministic slab logic."
                      title="Tax Regime Comparator"
                      triggerLabel="Tax Regime Comparator"
                    >
                      <TaxRegimeComparator />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Model loan repayments with deterministic EMI math and a principal-vs-interest visual split."
                      title="EMI & Loan Lab"
                      triggerLabel="EMI & Loan Lab"
                    >
                      <EmiCalculator />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Estimate your FIRE or retirement target corpus using inflation-adjusted expenses and the 4% rule."
                      title="Retirement Studio"
                      triggerLabel="Retirement Studio"
                    >
                      <RetirementCalculator />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Estimate a rule-of-thumb term life requirement using income, liabilities, and existing cover."
                      title="Insurance Mapper"
                      triggerLabel="Insurance Mapper"
                    >
                      <InsuranceMapper />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Create a fast 50/30/20 split of your monthly take-home pay with a visual category map."
                      title="Cash Flow Builder"
                      triggerLabel="Cash Flow Builder"
                    >
                      <CashflowBuilder />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Reverse an inclusive GST bill into base value, CGST, and SGST for business tax clarity."
                      title="GST & Business Tax"
                      triggerLabel="GST & Business Tax"
                    >
                      <GstTaxTool />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Simulate annualized return with a deterministic CAGR engine and understand how it differs from XIRR."
                      title="Investment Stack"
                      triggerLabel="Investment Stack"
                    >
                      <InvestmentStack />
                    </CalculatorModal>
                    <CalculatorModal
                      description="Project a future goal cost using inflation so long-term planning starts with the right target."
                      title="Goal Planning Suite"
                      triggerLabel="Goal Planning Suite"
                    >
                      <GoalPlanner />
                    </CalculatorModal>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Retail Signals</CardTitle>
                <CardDescription>
                  Fast summaries generated from deterministic transaction data.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <CalendarRange className="h-5 w-5 text-sky-500" />
                    <div>
                      <p className="font-semibold">Trend points</p>
                      <p className="text-sm text-muted-foreground">
                        {trendData.length} dated debit checkpoints available.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <WalletCards className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">Average debit size</p>
                      <p className="text-sm text-muted-foreground">
                        {debitTransactions.length
                          ? formatCurrency(totalSpend / debitTransactions.length)
                          : "Awaiting transaction history"}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <ArrowUpRight className="h-5 w-5 text-amber-500" />
                    <div>
                      <p className="font-semibold">Category leader</p>
                      <p className="text-sm text-muted-foreground">
                        {topCategory
                          ? `${topCategory.name} at ${formatCurrency(topCategory.value)}`
                          : "No category totals yet"}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {(transactionsQuery.error || retailProfileQuery.error || riskQuery.error) ? (
              <Card className="border-rose-500/30 bg-rose-500/10">
                <CardHeader>
                  <CardTitle>Sync Alert</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p>{transactionsQuery.error?.message}</p>
                  <p>{retailProfileQuery.error?.message}</p>
                  <p>{riskQuery.error?.message}</p>
                </CardContent>
              </Card>
            ) : null}
          </aside>
        </div>
      </DashboardAppShell>

      <AIChatbot />
    </>
  );
}
