import type { ISODay } from "./dates";
import type { DepotId } from "./fleet";
import type { Quote } from "./pricing";

export interface Booking {
  ref: string;
  machine: string;
  machineName: string;
  unit: string;
  depot: DepotId;
  start: ISODay;
  end: ISODay;
  delivery: boolean;
  postcode: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  reference: string;
  quote: Quote;
  createdAt: string;
}

export type BookingResult =
  | { status: "confirmed"; booking: Booking }
  | { status: "invalid"; fieldErrors: Record<string, string> }
  | { status: "unavailable"; message: string };

const STORAGE_KEY = "ferrow.bookings";

export function saveBooking(booking: Booking): void {
  const all = loadBookings().filter((item) => item.ref !== booking.ref);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...all, booking]));
}

export function loadBookings(): Booking[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  return Array.isArray(parsed) ? (parsed as Booking[]) : [];
}

/** Calendar file so the site team can put the delivery in their diary. */
export function toICS(booking: Booking): string {
  const compact = (day: ISODay) => day.replaceAll("-", "");
  const endExclusive = new Date(`${booking.end}T00:00:00Z`);
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ferrow Plant Hire//Reservation//EN",
    "BEGIN:VEVENT",
    `UID:${booking.ref}@ferrow.example`,
    `DTSTAMP:${booking.createdAt.replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${compact(booking.start)}`,
    `DTEND;VALUE=DATE:${compact(endExclusive.toISOString().slice(0, 10))}`,
    `SUMMARY:${booking.machineName} on hire (${booking.ref})`,
    `DESCRIPTION:Unit ${booking.unit}. ${booking.delivery ? `Delivery to ${booking.postcode}` : "Collect from depot"}.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
