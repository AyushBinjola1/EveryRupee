import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateRecommendedTermCover } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

export function InsuranceMapper() {
  const [currentAge, setCurrentAge] = useState(32);
  const [annualIncome, setAnnualIncome] = useState(1_800_000);
  const [currentLiabilities, setCurrentLiabilities] = useState(2_500_000);
  const [existingCover, setExistingCover] = useState(5_000_000);

  const recommendedCover = useMemo(
    () =>
      calculateRecommendedTermCover({
        annualIncome,
        currentLiabilities,
        existingCover,
      }),
    [annualIncome, currentLiabilities, existingCover],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>Term Cover Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="insurance-age">Current age</Label>
            <Input
              id="insurance-age"
              min={18}
              onChange={(event) => setCurrentAge(Number(event.target.value || 0))}
              step={1}
              type="number"
              value={currentAge}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="insurance-income">Annual income</Label>
            <Input
              id="insurance-income"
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
            <Label htmlFor="insurance-liabilities">Current liabilities</Label>
            <Input
              id="insurance-liabilities"
              min={0}
              onChange={(event) =>
                setCurrentLiabilities(Number(event.target.value || 0))
              }
              step={50000}
              type="number"
              value={currentLiabilities}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="insurance-cover">Existing cover</Label>
            <Input
              id="insurance-cover"
              min={0}
              onChange={(event) =>
                setExistingCover(Number(event.target.value || 0))
              }
              step={50000}
              type="number"
              value={existingCover}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20 bg-primary/10 sm:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Recommended Term Cover</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              {formatCurrency(recommendedCover)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Rule of thumb: `(Annual Income x 15) + Liabilities - Existing Cover`
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Income Multiple</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(annualIncome * 15)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Protection Gap</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(
                Math.max(currentLiabilities + annualIncome * 15 - existingCover, 0),
              )}
            </p>
          </CardContent>
        </Card>
        <Card className="sm:col-span-2">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Age is captured for planning context, but this hero tool uses a strict
              rule-of-thumb cover estimate. Actual underwriting and personal goals
              may justify a different number.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
