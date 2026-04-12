import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { calculateRetirementCorpus } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

export function RetirementCalculator() {
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(50);
  const [currentMonthlyExpenses, setCurrentMonthlyExpenses] = useState(60_000);
  const [expectedInflationRate, setExpectedInflationRate] = useState(6);
  const [expectedReturnRate, setExpectedReturnRate] = useState(10);

  const summary = useMemo(
    () =>
      calculateRetirementCorpus({
        currentAge,
        retirementAge,
        currentMonthlyExpenses,
        expectedInflationRate,
        expectedReturnRate,
      }),
    [
      currentAge,
      currentMonthlyExpenses,
      expectedInflationRate,
      expectedReturnRate,
      retirementAge,
    ],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>Retirement Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="retirement-current-age">Current age</Label>
              <span className="text-sm font-semibold text-primary">
                {currentAge} years
              </span>
            </div>
            <Slider
              id="retirement-current-age"
              max={60}
              min={18}
              onValueChange={([value]) => {
                setCurrentAge(value);
                if (value >= retirementAge) {
                  setRetirementAge(value + 1);
                }
              }}
              step={1}
              value={[currentAge]}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="retirement-age">Retirement age</Label>
              <span className="text-sm font-semibold text-primary">
                {retirementAge} years
              </span>
            </div>
            <Slider
              id="retirement-age"
              max={80}
              min={Math.max(currentAge + 1, 21)}
              onValueChange={([value]) => setRetirementAge(value)}
              step={1}
              value={[retirementAge]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="retirement-expenses">Current monthly expenses</Label>
            <Input
              id="retirement-expenses"
              min={0}
              onChange={(event) =>
                setCurrentMonthlyExpenses(Number(event.target.value || 0))
              }
              step={1000}
              type="number"
              value={currentMonthlyExpenses}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="retirement-inflation">Expected inflation (%)</Label>
              <span className="text-sm font-semibold text-primary">
                {expectedInflationRate.toFixed(1)}%
              </span>
            </div>
            <Slider
              id="retirement-inflation"
              max={12}
              min={1}
              onValueChange={([value]) => setExpectedInflationRate(value)}
              step={0.1}
              value={[expectedInflationRate]}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="retirement-return">Expected return (%)</Label>
              <span className="text-sm font-semibold text-primary">
                {expectedReturnRate.toFixed(1)}%
              </span>
            </div>
            <Slider
              id="retirement-return"
              max={18}
              min={1}
              onValueChange={([value]) => setExpectedReturnRate(value)}
              step={0.1}
              value={[expectedReturnRate]}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20 bg-primary/10 sm:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Required FIRE Corpus</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              {formatCurrency(summary.requiredCorpus)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Built from inflation-adjusted annual expenses using the 4% safe
              withdrawal rule.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Years to Retire</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{summary.yearsToRetire}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Future Monthly Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(summary.inflationAdjustedMonthlyExpenses)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Annual Retirement Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(summary.annualRetirementExpense)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Estimated Real Return</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {summary.realReturnRate.toFixed(2)}%
            </p>
          </CardContent>
        </Card>

        <Card className="sm:col-span-2">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              This calculator projects today&apos;s monthly expenses into the
              retirement year using inflation, annualizes the result, and divides by
              4% to estimate the retirement corpus. It is deterministic and runs
              entirely in the browser.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
