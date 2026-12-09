import {
  format,
  formatDistanceToNow,
  isValid,
  parseISO,
} from "date-fns";

export function parseDateInput(value: string): Date | null {
  const d = parseISO(value);
  return isValid(d) ? d : null;
}

export function formatDisplayDate(value: string | Date): string {
  const d = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(d)) return "—";
  return format(d, "dd MMM yyyy");
}

export function formatDisplayDateTime(value: string | Date): string {
  const d = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(d)) return "—";
  return format(d, "dd MMM yyyy, HH:mm");
}

export function formatRelative(value: string | Date): string {
  const d = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(d)) return "—";
  return formatDistanceToNow(d, { addSuffix: true });
}

export function toDateOnlyISO(date: Date): string {
  return format(date, "yyyy-MM-dd");
}
