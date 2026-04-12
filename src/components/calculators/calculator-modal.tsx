import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CalculatorModalProps {
  title: string;
  description: string;
  triggerLabel: string;
  statusLabel?: string;
  children: ReactNode;
}

export function CalculatorModal({
  title,
  description,
  triggerLabel,
  statusLabel = "Live Tool",
  children,
}: CalculatorModalProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="w-full items-start justify-between gap-2 rounded-xl border-border/70 bg-background/60 py-6 text-left font-medium hover:border-primary/35 hover:bg-accent/40"
          variant="outline"
        >
          <span className="min-w-0 break-words pr-1 leading-snug">
            {triggerLabel}
          </span>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            {statusLabel}
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl overflow-hidden border-border/70 p-0 shadow-fintech-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-chart-1 to-chart-4" />
        <div className="max-h-[80vh] overflow-y-auto px-1">
          <div className="grid gap-4 p-6">
            <DialogHeader className="pr-10">
              <DialogTitle className="text-xl font-semibold tracking-tight">
                {title}
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-relaxed">
                {description}
              </DialogDescription>
            </DialogHeader>
            {children}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
