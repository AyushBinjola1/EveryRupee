const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 1,
});

const percentFormatter = new Intl.NumberFormat("en-IN", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatCurrency(amount: number) {
  return inrFormatter.format(amount);
}

export function formatCompactCurrency(amount: number) {
  return compactFormatter.format(amount);
}

export function formatPercent(value: number) {
  return percentFormatter.format(value);
}
