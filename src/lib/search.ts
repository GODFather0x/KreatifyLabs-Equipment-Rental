import { z } from "zod";
import { addDays, diffDays, isDay, type ISODay } from "./dates";
import { isCategoryId, isDepotId, type CategoryId, type DepotId } from "./fleet";
import { MAX_HIRE_DAYS } from "./pricing";

export type RawParams = Record<string, string | string[] | undefined>;

export interface HireSearch {
  category?: CategoryId;
  depot?: DepotId;
  start: ISODay;
  end: ISODay;
  sort: "available" | "price";
  /** True when the dates came from the URL and were valid. */
  explicitDates: boolean;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Default window: three days starting tomorrow. */
export function defaultWindow(today: ISODay) {
  return { start: addDays(today, 1), end: addDays(today, 3) };
}

export function validWindow(start: unknown, end: unknown, today: ISODay): { start: ISODay; end: ISODay } | null {
  if (!isDay(start) || !isDay(end)) return null;
  if (start < today || end < start) return null;
  if (diffDays(start, end) + 1 > MAX_HIRE_DAYS) return null;
  if (diffDays(today, end) > 110) return null;
  return { start, end };
}

/** URL parameters are untrusted input. Anything invalid falls back to a safe default. */
export function parseSearch(params: RawParams, today: ISODay): HireSearch {
  const category = first(params.category);
  const depot = first(params.depot);
  const sort = first(params.sort);
  const window = validWindow(first(params.start), first(params.end), today);
  return {
    category: isCategoryId(category) ? category : undefined,
    depot: isDepotId(depot) ? depot : undefined,
    sort: sort === "price" ? "price" : "available",
    ...(window ?? defaultWindow(today)),
    explicitDates: window !== null,
  };
}

export function toQuery(values: Record<string, string | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) query.set(key, value);
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const bookingSchema = z.object({
  machine: z.string().min(1),
  depot: z.string().refine(isDepotId, "Choose a depot"),
  start: z.string().refine(isDay, "Choose an on-hire date"),
  end: z.string().refine(isDay, "Choose an off-hire date"),
  delivery: z.boolean(),
  postcode: z.string().trim().max(10),
  waiver: z.boolean(),
  name: z.string().trim().min(2, "Enter your full name").max(80),
  company: z.string().trim().max(80),
  email: z.email("Enter an email address like name@company.co.uk"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+() ]{7,20}$/, "Enter a phone number we can reach the site on"),
  reference: z.string().trim().max(40),
  acceptTerms: z.literal(true, "Confirm the hire terms to continue"),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;
