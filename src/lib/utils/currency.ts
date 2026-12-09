import type { CurrencyCode } from "@/types/enums";

/** Convert a decimal money value to integer minor units (cents/paise). */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

export function fromMinorUnits(minor: number): number {
  return Math.round(minor) / 100;
}

export function addMoney(a: number, b: number): number {
  return fromMinorUnits(toMinorUnits(a) + toMinorUnits(b));
}

export function subtractMoney(a: number, b: number): number {
  return fromMinorUnits(toMinorUnits(a) - toMinorUnits(b));
}

export function compareMoney(a: number, b: number): number {
  return toMinorUnits(a) - toMinorUnits(b);
}

export function clampMoneyNonNegative(amount: number): number {
  return fromMinorUnits(Math.max(0, toMinorUnits(amount)));
}

const currencyLocales: Record<CurrencyCode, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
  AED: "en-AE",
};

export function formatMoney(
  amount: number,
  currency: CurrencyCode | string = "INR",
  options?: Intl.NumberFormatOptions,
): string {
  const code = (currency || "INR") as CurrencyCode;
  const locale = currencyLocales[code] ?? "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
    ...options,
  }).format(amount);
}

export function parseMoneyInput(value: string): number | null {
  const cleaned = value.replace(/,/g, "").trim();
  if (!cleaned) return null;
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return null;
  return fromMinorUnits(toMinorUnits(n));
}
