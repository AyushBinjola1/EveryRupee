import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { compareTaxRegimes } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

export function TaxRegimeComparator() {
  const [annualIncome, setAnnualIncome] = useState(1_800_000);
  const [oldRegimeDeductions, setOldRegimeDeductions] = useState(200_000);

  const comparison = useMemo(
    () =>
      compareTaxRegimes({
        annualIncome,
        oldRegimeDeductions,
      }),
    [annualIncome, oldRegimeDeductions],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="border-border/80">
          <CardHeader>
            <CardTitle>Tax Inputs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tax-annual-income">Annual income</Label>
              <Input
                id="tax-annual-income"
                min={0}
                onChange={(event) =>
                  setAnnualIncome(Number(event.target.value || 0))
                }
                step={10000}
                type="number"
                value={annualIncome}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax-deductions">
                Old regime deductions and exemptions
              </Label>
              <Input
                id="tax-deductions"
                min={0}
                onChange={(event) =>
                  setOldRegimeDeductions(Number(event.target.value || 0))
                }
                step={5000}
                type="number"
                value={oldRegimeDeductions}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-emerald-500/20 bg-emerald-500/10">
            <CardHeader>
              <CardTitle className="text-lg">Old Regime</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">Taxable income</p>
              <p className="text-2xl font-semibold">
                {formatCurrency(comparison.oldRegimeTaxableIncome)}
              </p>
              <p className="pt-3 text-sm text-muted-foreground">Estimated tax</p>
              <p className="text-xl font-semibold">
                {formatCurrency(comparison.oldRegimeTax)}
              </p>
            </CardContent>
          </Card>
          <Card className="border-primary/20 bg-primary/10">
            <CardHeader>
              <CardTitle className="text-lg">New Regime</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">Taxable income</p>
              <p className="text-2xl font-semibold">
                {formatCurrency(comparison.newRegimeTaxableIncome)}
              </p>
              <p className="pt-3 text-sm text-muted-foreground">Estimated tax</p>
              <p className="text-xl font-semibold">
                {formatCurrency(comparison.newRegimeTax)}
              </p>
            </CardContent>
          </Card>
          <Card className="sm:col-span-2">
            <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Recommended regime</p>
                <div className="mt-2">
                  <Badge
                    className="px-4 py-1.5 text-sm"
                    variant={
                      comparison.recommendedRegime === "New"
                        ? "default"
                        : comparison.recommendedRegime === "Old"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {comparison.recommendedRegime}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Potential savings</p>
                <p className="mt-2 text-2xl font-semibold">
                  {formatCurrency(comparison.savings)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            This modal uses a deterministic salaried comparison model with old/new
            slab calculations, Section 87A rebate handling, and 4% cess. It is an
            illustrative estimator and does not model surcharge or special-rate
            income.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
