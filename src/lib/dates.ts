/** Calendar days are handled as ISO strings (YYYY-MM-DD) in UTC so server and client agree. */
export type ISODay = string;

const DAY_MS = 86_400_000;
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function toDay(date: Date): ISODay {
  return date.toISOString().slice(0, 10);
}

export function fromDay(day: ISODay): Date {
  return new Date(`${day}T00:00:00Z`);
}

export function isDay(value: unknown): value is ISODay {
  if (typeof value !== "string" || !ISO_RE.test(value)) return false;
  const time = fromDay(value).getTime();
  return !Number.isNaN(time) && toDay(new Date(time)) === value;
}

export function addDays(day: ISODay, count: number): ISODay {
  return toDay(new Date(fromDay(day).getTime() + count * DAY_MS));
}

/** Whole days from a to b. Positive when b is later. */
export function diffDays(a: ISODay, b: ISODay): number {
  return Math.round((fromDay(b).getTime() - fromDay(a).getTime()) / DAY_MS);
}

/** Inclusive list of days from start to end. */
export function eachDay(start: ISODay, end: ISODay): ISODay[] {
  const count = diffDays(start, end);
  if (count < 0) return [];
  return Array.from({ length: count + 1 }, (_, i) => addDays(start, i));
}

/** Monday is 0, Sunday is 6. */
export function weekdayIndex(day: ISODay): number {
  return (fromDay(day).getUTCDay() + 6) % 7;
}

export function startOfMonth(day: ISODay): ISODay {
  return `${day.slice(0, 8)}01`;
}

export function addMonths(day: ISODay, count: number): ISODay {
  const date = fromDay(startOfMonth(day));
  date.setUTCMonth(date.getUTCMonth() + count);
  return toDay(date);
}

export function daysInMonth(day: ISODay): number {
  const date = fromDay(startOfMonth(day));
  date.setUTCMonth(date.getUTCMonth() + 1);
  return diffDays(startOfMonth(day), toDay(date));
}

const formatters = {
  short: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
  long: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
  full: new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
  month: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
  weekday: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }),
};

export function formatDay(day: ISODay, style: keyof typeof formatters = "short"): string {
  return formatters[style].format(fromDay(day));
}

export function minDay(a: ISODay, b: ISODay): ISODay {
  return a <= b ? a : b;
}

export function maxDay(a: ISODay, b: ISODay): ISODay {
  return a >= b ? a : b;
}
