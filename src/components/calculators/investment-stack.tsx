import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateCagr } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

export function InvestmentStack() {
  const [initialInvestment, setInitialInvestment] = useState(500_000);
  const [finalValue, setFinalValue] = useState(950_000);
  const [years, setYears] = useState(5);

  const cagr = useMemo(
    () => calculateCagr(initialInvestment, finalValue, years),
    [finalValue, initialInvestment, years],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>CAGR vs XIRR Simulator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="investment-initial">Initial investment</Label>
            <Input
              id="investment-initial"
              min={0}
              onChange={(event) =>
                setInitialInvestment(Number(event.target.value || 0))
              }
              step={1000}
              type="number"
              value={initialInvestment}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="investment-final">Final value</Label>
            <Input
              id="investment-final"
              min={0}
              onChange={(event) =>
                setFinalValue(Number(event.target.value || 0))
              }
              step={1000}
              type="number"
              value={finalValue}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="investment-years">Time period (years)</Label>
            <Input
              id="investment-years"
              min={0.1}
              onChange={(event) => setYears(Number(event.target.value || 0))}
              step={0.1}
              type="number"
              value={years}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20 bg-primary/10 sm:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">CAGR</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{cagr.toFixed(2)}%</p>
            <p className="mt-2 text-sm text-muted-foreground">
              CAGR shows the smoothed annualized return between the initial and final
              portfolio values.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Initial Value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(initialInvestment)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Final Value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(finalValue)}
            </p>
          </CardContent>
        </Card>
        <Card className="sm:col-span-2">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              XIRR is useful when cash flows are irregular. This hero tool computes
              standard CAGR only, using a deterministic annual growth formula.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
