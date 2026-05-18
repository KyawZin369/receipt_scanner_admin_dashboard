export function parseAmount(raw: string | undefined | null): number {
  if (raw == null) return 0;
  const cleaned = String(raw).replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const first = cleaned.indexOf(".");
  const normalized =
    first === -1
      ? cleaned
      : cleaned.slice(0, first + 1) + cleaned.slice(first + 1).replace(/\./g, "");
  const n = Number.parseFloat(normalized);
  return Number.isFinite(n) ? n : 0;
}

export function sumExpenseItems(items: { price?: string }[] | undefined): number {
  if (!items?.length) return 0;
  return items.reduce((acc, it) => acc + parseAmount(it.price), 0);
}
