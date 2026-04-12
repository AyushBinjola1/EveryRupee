import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateSip } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

export function SipCalculator() {
  const [monthlyInvestment, setMonthlyInvestment] = useState(10_000);
  const [annualReturnRate, setAnnualReturnRate] = useState(12);
  const [years, setYears] = useState(15);

  const summary = useMemo(
    () =>
      calculateSip({
        monthlyInvestment,
        annualReturnRate,
        years,
      }),
    [annualReturnRate, monthlyInvestment, years],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>SIP Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sip-monthly-investment">Monthly investment</Label>
            <Input
              id="sip-monthly-investment"
              min={0}
              onChange={(event) =>
                setMonthlyInvestment(Number(event.target.value || 0))
              }
              step={500}
              type="number"
              value={monthlyInvestment}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sip-return-rate">Expected annual return (%)</Label>
            <Input
              id="sip-return-rate"
              min={0}
              onChange={(event) =>
                setAnnualReturnRate(Number(event.target.value || 0))
              }
              step={0.1}
              type="number"
              value={annualReturnRate}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sip-years">Investment horizon (years)</Label>
            <Input
              id="sip-years"
              min={1}
              onChange={(event) => setYears(Number(event.target.value || 1))}
              step={1}
              type="number"
              value={years}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="min-w-0 border-primary/20 bg-primary/10">
          <CardHeader>
            <CardTitle className="text-lg">Invested</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold break-words">
              {formatCurrency(summary.investedAmount)}
            </p>
          </CardContent>
        </Card>
        <Card className="min-w-0 border-emerald-500/20 bg-emerald-500/10">
          <CardHeader>
            <CardTitle className="text-lg">Estimated Returns</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold break-words">
              {formatCurrency(summary.estimatedReturns)}
            </p>
          </CardContent>
        </Card>
        <Card className="min-w-0 border-amber-500/20 bg-amber-500/10">
          <CardHeader>
            <CardTitle className="text-lg">Future Value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold break-words">
              {formatCurrency(summary.futureValue)}
            </p>
          </CardContent>
        </Card>
        <Card className="sm:col-span-3">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              This calculator uses deterministic monthly compounding and keeps all
              math in the browser. No model inference is used for investment
              projections.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
