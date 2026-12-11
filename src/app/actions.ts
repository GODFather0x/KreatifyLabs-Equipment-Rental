"use server";

import { randomBytes } from "node:crypto";
import { freeUnits, windowLength } from "@/lib/availability";
import type { BookingResult } from "@/lib/booking";
import { toDay } from "@/lib/dates";
import { getMachine, type DepotId } from "@/lib/fleet";
import { quote } from "@/lib/pricing";
import { bookingSchema, UK_POSTCODE, validWindow } from "@/lib/search";
import { addHire, readDiary } from "@/lib/store";

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newReference(): string {
  const bytes = randomBytes(6);
  return `FRW-${Array.from(bytes, (byte) => REF_ALPHABET[byte % REF_ALPHABET.length]).join("")}`;
}

/**
 * Creates a reservation. Nothing from the browser is trusted: the window, the availability and
 * the price are all worked out again here before a unit is allocated.
 */
export async function createBooking(input: unknown): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { status: "invalid", fieldErrors };
  }
  const data = parsed.data;
  if (data.delivery && !UK_POSTCODE.test(data.postcode)) {
    return { status: "invalid", fieldErrors: { postcode: "Enter the site postcode, for example LS10 1AB" } };
  }

  const today = toDay(new Date());
  const machine = getMachine(data.machine);
  const window = validWindow(data.start, data.end, today);
  if (!machine || !window) {
    return { status: "unavailable", message: "Those hire dates are no longer valid. Pick the dates again." };
  }

  const depot = data.depot as DepotId;
  const [unit] = freeUnits(machine, window, readDiary(today), depot);
  if (!unit) {
    return {
      status: "unavailable",
      message: "The last unit for those dates has just been taken. Pick another window or depot.",
    };
  }

  addHire({ unit: unit.id, ...window });
  return {
    status: "confirmed",
    booking: {
      ref: newReference(),
      machine: machine.slug,
      machineName: machine.name,
      unit: unit.id,
      depot,
      ...window,
      delivery: data.delivery,
      postcode: data.delivery ? data.postcode.toUpperCase() : "",
      name: data.name,
      company: data.company,
      email: data.email,
      phone: data.phone,
      reference: data.reference,
      quote: quote(machine, { days: windowLength(window), delivery: data.delivery, waiver: data.waiver }),
      createdAt: new Date().toISOString(),
    },
  };
}
