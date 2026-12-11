import type { Machine } from "./fleet";

export const VAT_RATE = 0.2;
export const WAIVER_RATE = 0.12;
export const MAX_HIRE_DAYS = 56;

/** Delivery and collection, charged each way, in pence. */
export const TRANSPORT_EACH_WAY: Record<Machine["transport"], number> = {
  light: 4500,
  heavy: 9500,
};

export interface QuoteInput {
  days: number;
  delivery: boolean;
  waiver: boolean;
}

export interface Quote {
  days: number;
  weeks: number;
  extraDays: number;
  /** True when the extra days were capped at the weekly rate. */
  cappedAtWeek: boolean;
  hire: number;
  transport: number;
  waiver: number;
  net: number;
  vat: number;
  total: number;
}

/**
 * Hire is charged per day, with every full week at the weekly rate.
 * Extra days never cost more than one more week. All amounts are integer pence.
 */
export function quote(machine: Pick<Machine, "dayRate" | "weekRate" | "transport">, input: QuoteInput): Quote {
  if (!Number.isInteger(input.days) || input.days < 1 || input.days > MAX_HIRE_DAYS) {
    throw new RangeError(`Hire length must be between 1 and ${MAX_HIRE_DAYS} days`);
  }
  const weeks = Math.floor(input.days / 7);
  const extraDays = input.days % 7;
  const extraAtDayRate = extraDays * machine.dayRate;
  const cappedAtWeek = extraAtDayRate > machine.weekRate;
  const hire = weeks * machine.weekRate + (cappedAtWeek ? machine.weekRate : extraAtDayRate);
  const transport = input.delivery ? TRANSPORT_EACH_WAY[machine.transport] * 2 : 0;
  const waiver = input.waiver ? Math.round(hire * WAIVER_RATE) : 0;
  const net = hire + transport + waiver;
  const vat = Math.round(net * VAT_RATE);
  return { days: input.days, weeks, extraDays, cappedAtWeek, hire, transport, waiver, net, vat, total: net + vat };
}

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const gbpWhole = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

export function formatMoney(pence: number, whole = false): string {
  return (whole ? gbpWhole : gbp).format(pence / 100);
}
