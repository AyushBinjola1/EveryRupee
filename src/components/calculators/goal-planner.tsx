import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateInflationAdjustedGoal } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";

export function GoalPlanner() {
  const [goalName, setGoalName] = useState("Child Education");
  const [currentCost, setCurrentCost] = useState(2_500_000);
  const [yearsToGoal, setYearsToGoal] = useState(12);
  const [expectedInflation, setExpectedInflation] = useState(8);

  const futureCost = useMemo(
    () => calculateInflationAdjustedGoal(currentCost, yearsToGoal, expectedInflation),
    [currentCost, expectedInflation, yearsToGoal],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>Inflation-Adjusted Target Calculator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal-name">Goal name</Label>
            <Input
              id="goal-name"
              onChange={(event) => setGoalName(event.target.value)}
              placeholder="Child Education"
              value={goalName}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-current-cost">Current cost</Label>
            <Input
              id="goal-current-cost"
              min={0}
              onChange={(event) => setCurrentCost(Number(event.target.value || 0))}
              step={1000}
              type="number"
              value={currentCost}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-years">Years to goal</Label>
            <Input
              id="goal-years"
              min={0}
              onChange={(event) => setYearsToGoal(Number(event.target.value || 0))}
              step={1}
              type="number"
              value={yearsToGoal}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-inflation">Expected inflation (%)</Label>
            <Input
              id="goal-inflation"
              min={0}
              onChange={(event) =>
                setExpectedInflation(Number(event.target.value || 0))
              }
              step={0.1}
              type="number"
              value={expectedInflation}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20 bg-primary/10 sm:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Future Cost for {goalName}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{formatCurrency(futureCost)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Future Cost = Current Cost x (1 + Inflation Rate)^Years
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Today&apos;s Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{formatCurrency(currentCost)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Inflation Horizon</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{yearsToGoal} years</p>
          </CardContent>
        </Card>
        <Card className="sm:col-span-2">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              This hero planner emphasizes how inflation changes goal costs over
              time, helping you size investment targets before selecting a strategy.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
