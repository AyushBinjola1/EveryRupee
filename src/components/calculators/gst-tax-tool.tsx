import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateReverseGst } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const gstRates = [5, 12, 18, 28];

export function GstTaxTool() {
  const [finalPrice, setFinalPrice] = useState(11_800);
  const [gstRate, setGstRate] = useState(18);

  const summary = useMemo(
    () => calculateReverseGst(finalPrice, gstRate),
    [finalPrice, gstRate],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>Reverse GST Calculator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gst-final-price">Final inclusive price</Label>
            <Input
              id="gst-final-price"
              min={0}
              onChange={(event) =>
                setFinalPrice(Number(event.target.value || 0))
              }
              step={100}
              type="number"
              value={finalPrice}
            />
          </div>
          <div className="space-y-2">
            <Label>GST rate</Label>
            <div className="grid grid-cols-4 gap-2">
              {gstRates.map((rate) => (
                <button
                  className={cn(
                    "rounded-2xl border px-3 py-2 text-sm font-semibold transition-colors",
                    gstRate === rate
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:bg-background",
                  )}
                  key={rate}
                  onClick={() => setGstRate(rate)}
                  type="button"
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Card className="border-primary/20 bg-primary/10">
          <CardHeader>
            <CardTitle className="text-lg">Reverse GST Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 rounded-2xl border border-border/70 bg-background/60 px-4 py-3 text-sm font-semibold">
              <span>Component</span>
              <span className="text-right">Amount</span>
            </div>
            <div className="grid grid-cols-2 rounded-2xl border border-border/70 bg-background/60 px-4 py-3 text-sm">
              <span>Base Value</span>
              <span className="text-right">{formatCurrency(summary.baseValue)}</span>
            </div>
            <div className="grid grid-cols-2 rounded-2xl border border-border/70 bg-background/60 px-4 py-3 text-sm">
              <span>CGST</span>
              <span className="text-right">{formatCurrency(summary.cgst)}</span>
            </div>
            <div className="grid grid-cols-2 rounded-2xl border border-border/70 bg-background/60 px-4 py-3 text-sm">
              <span>SGST</span>
              <span className="text-right">{formatCurrency(summary.sgst)}</span>
            </div>
            <div className="grid grid-cols-2 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm font-semibold">
              <span>Total</span>
              <span className="text-right">{formatCurrency(summary.total)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
