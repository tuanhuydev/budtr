export const formatMoney = (value: number | null) =>
  value === null ? '—' : `${Math.round(value).toLocaleString()} VND`;

export const formatMonths = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 1 });

/** Fills `{name}` placeholders; the shared t() only takes a key. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
