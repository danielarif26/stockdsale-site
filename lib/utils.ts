export function formatPrice(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function pct(a: number, b: number) {
  if (!b) return 0;
  return Math.round(((b - a) / b) * 100);
}

export function cn(...args: (string | false | null | undefined)[]) {
  return args.filter(Boolean).join(" ");
}
