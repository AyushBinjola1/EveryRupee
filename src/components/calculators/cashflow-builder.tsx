import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateBudgetSplit } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

const chartColors = ["#10b981", "#0ea5e9", "#f59e0b"];

function formatChartValue(value: unknown) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return formatCurrency(Number(normalized ?? 0));
}

export function CashflowBuilder() {
  const [monthlyTakeHomePay, setMonthlyTakeHomePay] = useState(120_000);

  const split = useMemo(
    () => generateBudgetSplit(monthlyTakeHomePay),
    [monthlyTakeHomePay],
  );

  const chartData = [
    { name: "Needs", value: split.needs },
    { name: "Wants", value: split.wants },
    { name: "Savings / Investing", value: split.savings },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[0.88fr_1.12fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>50 / 30 / 20 Budget Generator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cashflow-income">Monthly take-home pay</Label>
            <Input
              id="cashflow-income"
              min={0}
              onChange={(event) =>
                setMonthlyTakeHomePay(Number(event.target.value || 0))
              }
              step={1000}
              type="number"
              value={monthlyTakeHomePay}
            />
          </div>
          <div className="rounded-3xl border border-border/80 bg-background/45 p-4 text-sm text-muted-foreground">
            This planner allocates 50% to needs, 30% to wants, and 20% to savings
            and investing. It is a deterministic planning baseline, not a rigid rule.
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="sm:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Budget Split Visual</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-[1fr_1fr]">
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
                      {formatCurrency(monthlyTakeHomePay)}
                    </tspan>
                    <tspan className="fill-muted-foreground text-sm" dy="22" x="50%">
                      Take-home pay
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
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
