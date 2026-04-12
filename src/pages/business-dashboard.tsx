import {
  AlertTriangle,
  BadgeCheck,
  BadgeIndianRupee,
  BookOpen,
  Building2,
  FileSearch,
  FileText,
  Landmark,
  ReceiptText,
  ScanLine,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
import { formatCompactCurrency, formatCurrency } from "@/lib/formatters";
import { useAuth } from "@/providers/auth-provider";

interface BusinessInvoice {
  id: string;
  invoiceNumber: string;
  client: string;
  email: string;
  description: string;
  amount: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  issueDate: string;
  dueDate: string;
  status: "Draft" | "Pending" | "Paid";
}

interface InvoiceFormState {
  client: string;
  email: string;
  description: string;
  quantity: number;
  rate: number;
  gstRate: number;
  issueDate: string;
  dueDate: string;
}

interface BillComplianceFormState {
  vendorName: string;
  gstin: string;
  taxableAmount: number;
  gstAmount: number;
  billAmount: number;
}

type GSTRiskLevel = "Normal" | "Higher than expected";

interface BillComplianceRecord {
  id: string;
  fileName: string | null;
  vendorName: string;
  gstin: string;
  taxableAmount: number;
  gstAmount: number;
  billAmount: number;
  effectiveRate: number;
  nearestRate: number;
  gstNumberValid: boolean;
  gstRisk: GSTRiskLevel;
  createdAt: string;
}

interface KhataEntry {
  id: string;
  customerName: string;
  phone: string;
  amount: number;
  reason: string;
  date: string;
  status: "Pending" | "Paid";
}

interface KhataFormState {
  customerName: string;
  phone: string;
  amount: number;
  reason: string;
}

const cashFlowData = [
  { month: "Jan", inflow: 820000, outflow: 560000 },
  { month: "Feb", inflow: 910000, outflow: 610000 },
  { month: "Mar", inflow: 1040000, outflow: 690000 },
  { month: "Apr", inflow: 980000, outflow: 640000 },
  { month: "May", inflow: 1120000, outflow: 710000 },
  { month: "Jun", inflow: 1210000, outflow: 770000 },
];

const initialInvoices: BusinessInvoice[] = [
  {
    id: "invoice-1",
    invoiceNumber: "ER-INV-2026-001",
    client: "Northstar Retail Pvt Ltd",
    email: "finance@northstar.example",
    description: "Quarterly financial automation retainer",
    amount: 125000,
    gstRate: 18,
    gstAmount: 22500,
    totalAmount: 147500,
    issueDate: "2026-04-01",
    dueDate: "2026-04-15",
    status: "Pending",
  },
  {
    id: "invoice-2",
    invoiceNumber: "ER-INV-2026-002",
    client: "Urban Harvest Foods",
    email: "ops@urbanharvest.example",
    description: "Treasury workflow advisory sprint",
    amount: 85000,
    gstRate: 18,
    gstAmount: 15300,
    totalAmount: 100300,
    issueDate: "2026-04-03",
    dueDate: "2026-04-18",
    status: "Draft",
  },
  {
    id: "invoice-3",
    invoiceNumber: "ER-INV-2026-003",
    client: "Apex Tools Manufacturing",
    email: "accounts@apextools.example",
    description: "Cash forecasting workshop",
    amount: 145000,
    gstRate: 18,
    gstAmount: 26100,
    totalAmount: 171100,
    issueDate: "2026-04-04",
    dueDate: "2026-04-20",
    status: "Paid",
  },
];

const defaultInvoiceForm: InvoiceFormState = {
  client: "",
  email: "",
  description: "",
  quantity: 1,
  rate: 25000,
  gstRate: 18,
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
    .toISOString()
    .slice(0, 10),
};

const defaultBillForm: BillComplianceFormState = {
  vendorName: "",
  gstin: "",
  taxableAmount: 0,
  gstAmount: 0,
  billAmount: 0,
};

const initialKhataRecords: KhataEntry[] = [
  {
    id: "khata-1",
    customerName: "Rahul Sharma",
    phone: "9876543210",
    amount: 1450,
    reason: "Monthly groceries",
    date: "2026-04-02",
    status: "Pending",
  },
  {
    id: "khata-2",
    customerName: "Priya Patel",
    phone: "9876543211",
    amount: 320,
    reason: "Stationery supplies",
    date: "2026-04-05",
    status: "Pending",
  },
  {
    id: "khata-3",
    customerName: "Amit Kumar",
    phone: "9876543212",
    amount: 850,
    reason: "Medicines",
    date: "2026-03-28",
    status: "Paid",
  },
];

const defaultKhataForm: KhataFormState = {
  customerName: "",
  phone: "",
  amount: 0,
  reason: "",
};

const gstSlabs = [0, 5, 12, 18, 28];

function nearestGSTSlab(rate: number) {
  return gstSlabs.reduce((nearest, slab) =>
    Math.abs(slab - rate) < Math.abs(nearest - rate) ? slab : nearest,
  );
}

function gstinChecksumValid(gstin: string) {
  const normalized = gstin.trim().toUpperCase();
  if (!/^[0-9]{2}[A-Z0-9]{13}$/.test(normalized)) {
    return false;
  }

  const charset = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const factor = [1, 2];
  let sum = 0;

  for (let index = 0; index < 14; index += 1) {
    const codePoint = charset.indexOf(normalized[index]);
    if (codePoint < 0) {
      return false;
    }
    const product = codePoint * factor[index % 2];
    sum += Math.floor(product / 36) + (product % 36);
  }

  const checkCodePoint = (36 - (sum % 36)) % 36;
  return charset[checkCodePoint] === normalized[14];
}

function extractBillDetails(content: string, fileName: string) {
  const gstinMatch = content.match(/\b[0-9]{2}[A-Z0-9]{13}\b/i);

  const totalGSTMatch = content.match(
    /\b(?:total\s*gst|gst\s*amount|igst|cgst\+sgst)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  );
  const taxableMatch = content.match(
    /\b(?:taxable\s*value|subtotal|base\s*amount|amount\s*before\s*tax)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  );
  const billAmountMatch = content.match(
    /\b(?:invoice\s*total|total\s*amount|grand\s*total|net\s*amount)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  );

  const parseAmount = (raw: string | undefined) =>
    Number.parseFloat((raw ?? "").replace(/,/g, "")) || 0;

  return {
    vendorName: fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
    gstin: (gstinMatch?.[0] ?? "").toUpperCase(),
    taxableAmount: parseAmount(taxableMatch?.[1]),
    gstAmount: parseAmount(totalGSTMatch?.[1]),
    billAmount: parseAmount(billAmountMatch?.[1]),
  };
}

function formatChartValue(value: unknown) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return formatCurrency(Number(normalized ?? 0));
}

const BUSINESS_NAV: DashboardNavItem[] = [
  { href: "#overview", label: "Overview" },
  { href: "#cashflow", label: "Cash flow" },
  { href: "#khata", label: "Khata Book" },
  { href: "#invoices", label: "GST invoices" },
  { href: "#bill-compliance", label: "Bill GST check" },
  { href: "#receivables", label: "Receivables" },
  { href: "#notes", label: "Ops notes" },
];

export function BusinessDashboard() {
  const { profile } = useAuth();
  const [invoiceForm, setInvoiceForm] = useState(defaultInvoiceForm);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [billForm, setBillForm] = useState(defaultBillForm);
  const [lastBillFile, setLastBillFile] = useState<string | null>(null);
  const [billRecords, setBillRecords] = useState<BillComplianceRecord[]>([]);
  const [khataRecords, setKhataRecords] = useState(initialKhataRecords);
  const [khataForm, setKhataForm] = useState(defaultKhataForm);

  const preview = useMemo(() => {
    const amount = invoiceForm.quantity * invoiceForm.rate;
    const gstAmount = amount * (invoiceForm.gstRate / 100);
    return {
      amount,
      gstAmount,
      totalAmount: amount + gstAmount,
    };
  }, [invoiceForm.gstRate, invoiceForm.quantity, invoiceForm.rate]);

  const totalInflow = useMemo(
    () => cashFlowData.reduce((sum, item) => sum + item.inflow, 0),
    [],
  );
  const totalOutflow = useMemo(
    () => cashFlowData.reduce((sum, item) => sum + item.outflow, 0),
    [],
  );
  const netCash = totalInflow - totalOutflow;
  const pendingReceivables = useMemo(
    () =>
      invoices
        .filter((invoice) => invoice.status !== "Paid")
        .reduce((sum, invoice) => sum + invoice.totalAmount, 0),
    [invoices],
  );
  const totalGSTPaid = useMemo(
    () => billRecords.reduce((sum, record) => sum + record.gstAmount, 0),
    [billRecords],
  );
  const suspiciousBills = useMemo(
    () =>
      billRecords.filter((record) => record.gstRisk === "Higher than expected")
        .length,
    [billRecords],
  );
  const totalKhataPending = useMemo(
    () =>
      khataRecords
        .filter((k) => k.status === "Pending")
        .reduce((sum, k) => sum + k.amount, 0),
    [khataRecords],
  );

  function updateField<Key extends keyof InvoiceFormState>(
    key: Key,
    value: InvoiceFormState[Key],
  ) {
    setInvoiceForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateBillField<Key extends keyof BillComplianceFormState>(
    key: Key,
    value: BillComplianceFormState[Key],
  ) {
    setBillForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateKhataField<Key extends keyof KhataFormState>(
    key: Key,
    value: KhataFormState[Key],
  ) {
    setKhataForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleBillUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const lower = file.name.toLowerCase();
    const supported = lower.endsWith(".txt") || lower.endsWith(".csv") || lower.endsWith(".json");

    if (!supported) {
      toast.error(
        "Auto extraction currently supports TXT / CSV / JSON bills. For image/PDF scans, fill fields manually.",
      );
      setLastBillFile(file.name);
      event.target.value = "";
      return;
    }

    try {
      const content = await file.text();
      const extracted = extractBillDetails(content, file.name);
      setBillForm((current) => ({
        ...current,
        vendorName: extracted.vendorName || current.vendorName,
        gstin: extracted.gstin || current.gstin,
        taxableAmount: extracted.taxableAmount || current.taxableAmount,
        gstAmount: extracted.gstAmount || current.gstAmount,
        billAmount: extracted.billAmount || current.billAmount,
      }));
      setLastBillFile(file.name);
      toast.success("Bill scanned", {
        description: "Detected GST and amount fields have been populated where found.",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Bill content could not be read.",
      );
    } finally {
      event.target.value = "";
    }
  }

  function handleRegisterBill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!billForm.vendorName.trim()) {
      toast.error("Vendor name is required.");
      return;
    }

    if (billForm.taxableAmount <= 0 || billForm.gstAmount < 0 || billForm.billAmount <= 0) {
      toast.error("Enter valid bill amounts before registering.");
      return;
    }

    const effectiveRate = (billForm.gstAmount / billForm.taxableAmount) * 100;
    const nearestRate = nearestGSTSlab(effectiveRate);
    const gstRisk: GSTRiskLevel =
      effectiveRate > nearestRate + 2 ? "Higher than expected" : "Normal";
    const gstNumberValid = gstinChecksumValid(billForm.gstin);

    const next: BillComplianceRecord = {
      id: `bill-${Date.now()}`,
      fileName: lastBillFile,
      vendorName: billForm.vendorName.trim(),
      gstin: billForm.gstin.trim().toUpperCase(),
      taxableAmount: billForm.taxableAmount,
      gstAmount: billForm.gstAmount,
      billAmount: billForm.billAmount,
      effectiveRate,
      nearestRate,
      gstNumberValid,
      gstRisk,
      createdAt: new Date().toISOString(),
    };

    setBillRecords((current) => [next, ...current]);
    setBillForm(defaultBillForm);
    setLastBillFile(null);

    if (!gstNumberValid || gstRisk === "Higher than expected") {
      toast.warning("Bill registered with review flags", {
        description:
          !gstNumberValid && gstRisk === "Higher than expected"
            ? "GSTIN checksum failed and GST rate appears high."
            : !gstNumberValid
              ? "GSTIN checksum failed for this bill."
              : "GST appears higher than expected slab.",
      });
      return;
    }

    toast.success("Bill registered as payment", {
      description: "GSTIN and GST amount look normal for this entry.",
    });
  }

  function handleGenerateInvoice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextInvoice: BusinessInvoice = {
      id: `invoice-${Date.now()}`,
      invoiceNumber: `ER-INV-2026-${String(invoices.length + 1).padStart(3, "0")}`,
      client: invoiceForm.client,
      email: invoiceForm.email,
      description: invoiceForm.description,
      amount: preview.amount,
      gstRate: invoiceForm.gstRate,
      gstAmount: preview.gstAmount,
      totalAmount: preview.totalAmount,
      issueDate: invoiceForm.issueDate,
      dueDate: invoiceForm.dueDate,
      status: "Pending",
    };

    setInvoices((current) => [nextInvoice, ...current]);
    setInvoiceForm(defaultInvoiceForm);

    toast.success("Invoice generated", {
      description: `${nextInvoice.invoiceNumber} created for ${nextInvoice.client}.`,
    });
  }

  function handleAddKhata(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!khataForm.customerName.trim()) {
      toast.error("Customer name is required.");
      return;
    }

    if (khataForm.amount <= 0) {
      toast.error("Amount must be greater than zero.");
      return;
    }

    const newKhata: KhataEntry = {
      id: `khata-${Date.now()}`,
      customerName: khataForm.customerName.trim(),
      phone: khataForm.phone.trim(),
      amount: khataForm.amount,
      reason: khataForm.reason.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: "Pending",
    };

    setKhataRecords((current) => [newKhata, ...current]);
    setKhataForm(defaultKhataForm);

    toast.success("Khata entry added", {
      description: `Recorded ${formatCurrency(newKhata.amount)} for ${newKhata.customerName}.`,
    });
  }

  function handleMarkKhataPaid(id: string) {
    setKhataRecords((current) =>
      current.map((k) => (k.id === id ? { ...k, status: "Paid" } : k)),
    );
    toast.success("Amount marked as paid");
  }

  return (
    <>
      <DashboardAppShell
        description={`Corporate treasury for cash, invoices, and receivables—built for ${profile?.fullName ?? "your team"}.`}
        navItems={BUSINESS_NAV}
        productBadge={
          <Badge
            className="gap-2 border-primary/25 bg-primary/5 px-4 py-2 text-[13px] font-medium"
            variant="outline"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            Business treasury workspace
          </Badge>
        }
        title="Treasury control room"
      >
        <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <section className="space-y-6">
            <div
              className="grid scroll-mt-28 gap-4 md:grid-cols-2 xl:grid-cols-4"
              id="overview"
            >
              <StatTile
                icon={<TrendingUp className="h-5 w-5" />}
                label="Total inflow"
                value={formatCompactCurrency(totalInflow)}
                variant="emphasis"
              />
              <StatTile
                icon={<TrendingDown className="h-5 w-5 text-rose-500" />}
                label="Total outflow"
                value={formatCompactCurrency(totalOutflow)}
              />
              <StatTile
                icon={<Landmark className="h-5 w-5 text-chart-1" />}
                label="Net cash position"
                value={formatCompactCurrency(netCash)}
              />
              <StatTile
                icon={<BadgeIndianRupee className="h-5 w-5 text-chart-4" />}
                label="Pending receivables"
                value={formatCompactCurrency(pendingReceivables)}
              />
            </div>

            <Card className="scroll-mt-28" id="cashflow">
              <CardHeader>
                <CardTitle>Cash Flow Visualizer</CardTitle>
                <CardDescription>
                  Initial inflow vs outflow monitoring with mock corporate data,
                  ready to connect to live business ledgers in the next backend pass.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[340px]">
                  <ResponsiveContainer height="100%" width="100%">
                    <BarChart data={cashFlowData}>
                      <CartesianGrid opacity={0.12} vertical={false} />
                      <XAxis axisLine={false} dataKey="month" tickLine={false} />
                      <YAxis
                        axisLine={false}
                        tickFormatter={(value) => formatCompactCurrency(Number(value))}
                        tickLine={false}
                        width={90}
                      />
                      <Tooltip formatter={formatChartValue} />
                      <Legend />
                      <Bar
                        dataKey="inflow"
                        fill="hsl(var(--chart-2))"
                        name="Inflow"
                        radius={[8, 8, 0, 0]}
                      />
                      <Bar
                        dataKey="outflow"
                        fill="hsl(var(--chart-1))"
                        name="Outflow"
                        radius={[8, 8, 0, 0]}
                      />
                      </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="scroll-mt-28 overflow-hidden" id="khata">
              <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-400 to-rose-400" />
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>Khata Book (Store Credit)</CardTitle>
                    <CardDescription>
                      Record amounts for retail customers who promise to pay later.
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-muted-foreground">Pending Dues</p>
                    <p className="font-mono text-xl font-semibold text-amber-500">
                      {formatCurrency(totalKhataPending)}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                <form className="space-y-4" onSubmit={handleAddKhata}>
                  <div className="space-y-2">
                    <Label htmlFor="khata-customer">Customer Name</Label>
                    <Input
                      id="khata-customer"
                      onChange={(e) => updateKhataField("customerName", e.target.value)}
                      placeholder="Rahul Sharma"
                      required
                      value={khataForm.customerName}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="khata-phone">Phone Number (Optional)</Label>
                      <Input
                        id="khata-phone"
                        onChange={(e) => updateKhataField("phone", e.target.value)}
                        placeholder="9876543210"
                        type="tel"
                        value={khataForm.phone}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="khata-amount">Amount</Label>
                      <Input
                        id="khata-amount"
                        min={1}
                        onChange={(e) =>
                          updateKhataField("amount", Number(e.target.value || 0))
                        }
                        required
                        step={1}
                        type="number"
                        value={khataForm.amount}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="khata-reason">Reason / Items</Label>
                    <Input
                      id="khata-reason"
                      onChange={(e) => updateKhataField("reason", e.target.value)}
                      placeholder="e.g. Monthly groceries"
                      required
                      value={khataForm.reason}
                    />
                  </div>
                  <Button className="w-full sm:w-auto" size="lg" type="submit">
                    <BookOpen className="h-4 w-4" />
                    Add to Khata
                  </Button>
                </form>

                <div className="space-y-3">
                  {khataRecords.map((record) => (
                    <div
                      className="rounded-2xl border border-border/80 bg-background/45 p-4"
                      key={record.id}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{record.customerName}</p>
                            {record.status === "Paid" && (
                              <Badge variant="outline" className="border-emerald-500/30 text-emerald-500">Paid</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{record.reason}</p>
                          <div className="mt-2 text-xs text-muted-foreground flex gap-3">
                            <span>{record.date}</span>
                            {record.phone && <span>{record.phone}</span>}
                          </div>
                        </div>
                        <div className="text-right flex flex-col items-end gap-2">
                          <p className="font-semibold">{formatCurrency(record.amount)}</p>
                          {record.status === "Pending" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="h-7 text-xs"
                              onClick={() => handleMarkKhataPaid(record.id)}
                            >
                              Mark paid
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {!khataRecords.length && (
                    <div className="rounded-2xl border border-border/80 bg-background/45 p-4 text-sm text-muted-foreground text-center">
                      No khata entries yet.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="scroll-mt-28 overflow-hidden" id="invoices">
              <div className="h-1 bg-gradient-to-r from-primary via-chart-1 to-chart-4" />
              <CardHeader>
                <CardTitle>GST Invoice Generator</CardTitle>
                <CardDescription>
                  Deterministic invoice math with line value, GST, and total payable,
                  stored locally as a mock `business_invoices` ledger.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                <form className="space-y-4" onSubmit={handleGenerateInvoice}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="invoice-client">Client</Label>
                      <Input
                        id="invoice-client"
                        onChange={(event) => updateField("client", event.target.value)}
                        placeholder="Client company name"
                        required
                        value={invoiceForm.client}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invoice-email">Client email</Label>
                      <Input
                        id="invoice-email"
                        onChange={(event) => updateField("email", event.target.value)}
                        placeholder="billing@client.com"
                        required
                        type="email"
                        value={invoiceForm.email}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoice-description">Line item description</Label>
                    <Input
                      id="invoice-description"
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      placeholder="Treasury advisory retainer"
                      required
                      value={invoiceForm.description}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="invoice-quantity">Quantity</Label>
                      <Input
                        id="invoice-quantity"
                        min={1}
                        onChange={(event) =>
                          updateField("quantity", Number(event.target.value || 1))
                        }
                        required
                        step={1}
                        type="number"
                        value={invoiceForm.quantity}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invoice-rate">Rate</Label>
                      <Input
                        id="invoice-rate"
                        min={0}
                        onChange={(event) =>
                          updateField("rate", Number(event.target.value || 0))
                        }
                        required
                        step={1000}
                        type="number"
                        value={invoiceForm.rate}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invoice-gst-rate">GST rate (%)</Label>
                      <Input
                        id="invoice-gst-rate"
                        min={0}
                        onChange={(event) =>
                          updateField("gstRate", Number(event.target.value || 0))
                        }
                        required
                        step={1}
                        type="number"
                        value={invoiceForm.gstRate}
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="invoice-issue-date">Issue date</Label>
                      <Input
                        id="invoice-issue-date"
                        onChange={(event) => updateField("issueDate", event.target.value)}
                        required
                        type="date"
                        value={invoiceForm.issueDate}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invoice-due-date">Due date</Label>
                      <Input
                        id="invoice-due-date"
                        onChange={(event) => updateField("dueDate", event.target.value)}
                        required
                        type="date"
                        value={invoiceForm.dueDate}
                      />
                    </div>
                  </div>
                  <Button className="w-full sm:w-auto" size="lg" type="submit">
                    <ReceiptText className="h-4 w-4" />
                    Generate invoice
                  </Button>
                </form>

                <div className="space-y-4">
                  <Card className="border-primary/20 bg-primary/10">
                    <CardHeader>
                      <CardTitle className="text-lg">Invoice Preview</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Taxable value</span>
                        <span className="font-semibold">
                          {formatCurrency(preview.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          GST @ {invoiceForm.gstRate}%
                        </span>
                        <span className="font-semibold">
                          {formatCurrency(preview.gstAmount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-border/70 pt-4">
                        <span className="font-semibold">Total payable</span>
                        <span className="text-xl font-semibold">
                          {formatCurrency(preview.totalAmount)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Why this matters</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <p>
                        Sequential numbering keeps receivable workflows audit-ready.
                      </p>
                      <p>
                        Deterministic GST math protects business documents from
                        opaque calculations.
                      </p>
                      <p>
                        This local ledger can be moved into a real `business_invoices`
                        Supabase table when you want persistence and RLS.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card className="scroll-mt-28 overflow-hidden" id="bill-compliance">
              <div className="h-1 bg-gradient-to-r from-chart-2 via-primary to-chart-4" />
              <CardHeader>
                <CardTitle>Bill Scan + GST Compliance Check</CardTitle>
                <CardDescription>
                  Upload a vendor bill, register it as a payment entry, validate GSTIN format/checksum,
                  and flag unusually high GST.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
                <form className="space-y-4" onSubmit={handleRegisterBill}>
                  <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4">
                    <Label className="mb-2 block" htmlFor="business-bill-upload">
                      Upload bill (TXT / CSV / JSON)
                    </Label>
                    <Input
                      id="business-bill-upload"
                      onChange={handleBillUpload}
                      type="file"
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      OCR for image/PDF is not wired yet; upload text exports or fill fields manually.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="bill-vendor-name">Vendor / Business name</Label>
                      <Input
                        id="bill-vendor-name"
                        onChange={(event) =>
                          updateBillField("vendorName", event.target.value)
                        }
                        placeholder="ABC Traders Pvt Ltd"
                        required
                        value={billForm.vendorName}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bill-gstin">GST number (GSTIN)</Label>
                      <Input
                        id="bill-gstin"
                        onChange={(event) =>
                          updateBillField("gstin", event.target.value.toUpperCase())
                        }
                        placeholder="27ABCDE1234F1Z5"
                        required
                        value={billForm.gstin}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="bill-taxable">Taxable amount</Label>
                      <Input
                        id="bill-taxable"
                        min={0}
                        onChange={(event) =>
                          updateBillField("taxableAmount", Number(event.target.value || 0))
                        }
                        required
                        step={0.01}
                        type="number"
                        value={billForm.taxableAmount}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bill-gst-amount">Total GST amount</Label>
                      <Input
                        id="bill-gst-amount"
                        min={0}
                        onChange={(event) =>
                          updateBillField("gstAmount", Number(event.target.value || 0))
                        }
                        required
                        step={0.01}
                        type="number"
                        value={billForm.gstAmount}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bill-total-amount">Bill amount</Label>
                      <Input
                        id="bill-total-amount"
                        min={0}
                        onChange={(event) =>
                          updateBillField("billAmount", Number(event.target.value || 0))
                        }
                        required
                        step={0.01}
                        type="number"
                        value={billForm.billAmount}
                      />
                    </div>
                  </div>

                  <Button className="w-full sm:w-auto" size="lg" type="submit">
                    <ScanLine className="h-4 w-4" />
                    Register bill payment
                  </Button>
                </form>

                <div className="space-y-4">
                  <Card className="border-primary/20 bg-primary/10">
                    <CardHeader>
                      <CardTitle className="text-lg">GST Guard Snapshot</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Bills registered</span>
                        <span className="font-semibold">{billRecords.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Total GST paid</span>
                        <span className="font-semibold">
                          {formatCurrency(totalGSTPaid)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Flagged entries</span>
                        <span className="font-semibold">{suspiciousBills}</span>
                      </div>
                      {lastBillFile ? (
                        <div className="rounded-xl border border-border/60 bg-background/70 px-3 py-2 text-xs text-muted-foreground">
                          Last upload: {lastBillFile}
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Validation logic</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                      <p>GSTIN is checked for format and checksum validity.</p>
                      <p>
                        Effective GST rate = GST amount / taxable amount. It is compared
                        to nearest slab (0%, 5%, 12%, 18%, 28%).
                      </p>
                      <p>Flag appears if observed rate is more than 2% above nearest slab.</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <aside className="space-y-6">
            <Card className="scroll-mt-28" id="receivables">
              <CardHeader>
                <CardTitle>Receivables Tracker</CardTitle>
                <CardDescription>
                  Mock invoice ledger with the exact fields we would carry into the
                  next Supabase table iteration.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {invoices.map((invoice) => (
                  <div
                    className="rounded-3xl border border-border/80 bg-background/45 p-4"
                    key={invoice.id}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">{invoice.client}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {invoice.invoiceNumber}
                        </p>
                      </div>
                      <Badge
                        variant={
                          invoice.status === "Paid"
                            ? "default"
                            : invoice.status === "Pending"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </div>
                    <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span>Client</span>
                        <span>{invoice.client}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Amount</span>
                        <span>{formatCurrency(invoice.totalAmount)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Status</span>
                        <span>{invoice.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent GST checks</CardTitle>
                <CardDescription>
                  Newly registered bill payments with validation outcomes.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {billRecords.slice(0, 4).map((bill) => (
                  <div
                    className="rounded-2xl border border-border/80 bg-background/45 p-4"
                    key={bill.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{bill.vendorName}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {bill.fileName ?? "Manual entry"}
                        </p>
                      </div>
                      <Badge
                        className={
                          bill.gstRisk === "Higher than expected"
                            ? "border-destructive/40 bg-destructive/15 text-destructive"
                            : undefined
                        }
                        variant="secondary"
                      >
                        {bill.gstRisk}
                      </Badge>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        {bill.gstNumberValid ? (
                          <BadgeCheck className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                        )}
                        GSTIN {bill.gstNumberValid ? "looks valid" : "failed checksum"}
                      </p>
                      <p className="font-mono text-xs">
                        Eff. rate {bill.effectiveRate.toFixed(2)}% vs slab {bill.nearestRate}%
                      </p>
                    </div>
                  </div>
                ))}
                {!billRecords.length ? (
                  <div className="rounded-2xl border border-border/80 bg-background/45 p-4 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <FileSearch className="h-4 w-4 text-primary" />
                      No bill checks yet. Upload a bill to start validation.
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card className="scroll-mt-28" id="notes">
              <CardHeader>
                <CardTitle>Operating Notes</CardTitle>
                <CardDescription>
                  Fast prompts for the finance operations team.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">Collection focus</p>
                      <p className="text-sm text-muted-foreground">
                        {invoices.filter((invoice) => invoice.status === "Pending").length}{" "}
                        pending invoices should be nudged this week.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-amber-500" />
                    <div>
                      <p className="font-semibold">Invoice policy</p>
                      <p className="text-sm text-muted-foreground">
                        Use deterministic rates and tax rules only. No model-driven
                        invoice creation is allowed.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </DashboardAppShell>

      <AIChatbot />
    </>
  );
}
