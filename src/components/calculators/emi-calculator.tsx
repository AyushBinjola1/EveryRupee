import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { calculateEmi } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

type TenureUnit = "years" | "months";

const chartColors = ["#10b981", "#f59e0b"];

function formatChartValue(value: unknown) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return formatCurrency(Number(normalized ?? 0));
}

export function EmiCalculator() {
  const [principal, setPrincipal] = useState(2_500_000);
  const [annualInterestRate, setAnnualInterestRate] = useState(8.5);
  const [tenureValue, setTenureValue] = useState(20);
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>("years");

  const tenureMonths =
    tenureUnit === "years" ? tenureValue * 12 : Math.max(tenureValue, 1);

  const summary = useMemo(
    () =>
      calculateEmi({
        principal,
        annualInterestRate,
        tenureMonths,
      }),
    [annualInterestRate, principal, tenureMonths],
  );

  const chartData = [
    { name: "Principal", value: principal },
    { name: "Total Interest", value: summary.totalInterest },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>Loan Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="emi-principal">Principal amount</Label>
              <span className="text-sm font-semibold text-primary">
                {formatCurrency(principal)}
              </span>
            </div>
            <Slider
              id="emi-principal"
              max={20_000_000}
              min={100_000}
              onValueChange={([value]) => setPrincipal(value)}
              step={50_000}
              value={[principal]}
            />
            <Input
              min={0}
              onChange={(event) =>
                setPrincipal(Number(event.target.value || 0))
              }
              step={50_000}
              type="number"
              value={principal}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="emi-rate">Interest rate (%)</Label>
              <span className="text-sm font-semibold text-primary">
                {annualInterestRate.toFixed(2)}%
              </span>
            </div>
            <Slider
              id="emi-rate"
              max={24}
              min={1}
              onValueChange={([value]) => setAnnualInterestRate(value)}
              step={0.05}
              value={[annualInterestRate]}
            />
            <Input
              min={0}
              onChange={(event) =>
                setAnnualInterestRate(Number(event.target.value || 0))
              }
              step={0.05}
              type="number"
              value={annualInterestRate}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="emi-tenure">Loan tenure</Label>
              <span className="text-sm font-semibold text-primary">
                {tenureValue} {tenureUnit}
              </span>
            </div>
            <div className="flex rounded-full bg-muted p-1">
              {(["years", "months"] as TenureUnit[]).map((unit) => (
                <button
                  className={cn(
                    "flex-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    tenureUnit === unit
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground",
                  )}
                  key={unit}
                  onClick={() => {
                    setTenureUnit(unit);
                    setTenureValue(unit === "years" ? 20 : 240);
                  }}
                  type="button"
                >
                  {unit === "years" ? "Years" : "Months"}
                </button>
              ))}
            </div>
            <Slider
              id="emi-tenure"
              max={tenureUnit === "years" ? 35 : 420}
              min={tenureUnit === "years" ? 1 : 6}
              onValueChange={([value]) => setTenureValue(value)}
              step={1}
              value={[tenureValue]}
            />
            <Input
              min={1}
              onChange={(event) =>
                setTenureValue(Number(event.target.value || 1))
              }
              step={1}
              type="number"
              value={tenureValue}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-primary/20 bg-primary/10">
          <CardHeader>
            <CardTitle className="text-lg">Monthly EMI</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(summary.monthlyEmi)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-amber-500/10">
          <CardHeader>
            <CardTitle className="text-lg">Total Interest</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(summary.totalInterest)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-emerald-500/20 bg-emerald-500/10">
          <CardHeader>
            <CardTitle className="text-lg">Total Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(summary.totalAmount)}
            </p>
          </CardContent>
        </Card>

        <Card className="sm:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Principal vs Interest</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="w-full h-64 mt-4">
              <ResponsiveContainer height="100%" width="100%">
                <PieChart>
                  <Pie
                    cx="50%"
                    cy="50%"
                    data={chartData}
                    dataKey="value"
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={4}
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        fill={chartColors[index % chartColors.length]}
                        key={entry.name}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={formatChartValue} />
                  <text dominantBaseline="middle" textAnchor="middle" x="50%" y="48%">
                    <tspan className="fill-foreground text-xl font-semibold">
                      {formatCurrency(summary.monthlyEmi)}
                    </tspan>
                    <tspan className="fill-muted-foreground text-sm" dy="22" x="50%">
                      Monthly EMI
                    </tspan>
                  </text>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {chartData.map((item, index) => (
                <div
                  className="flex items-center justify-between rounded-2xl border border-border/80 bg-background/45 px-4 py-3"
                  key={item.name}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: chartColors[index % chartColors.length] }}
                    />
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
              <div className="rounded-2xl border border-border/80 bg-background/45 p-4 text-sm text-muted-foreground">
                This tool uses the standard deterministic EMI formula with monthly
                compounding. No LLM or probabilistic model is involved.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
