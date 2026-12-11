import "server-only";
import { seedDiary, type Hire } from "./bookings";
import type { ISODay } from "./dates";

/**
 * Reservations made through the site during this server's lifetime.
 * This stands in for the hire desk database: the interface (read the diary, add a hire) is what
 * a production adapter would implement against Postgres.
 */
const globalStore = globalThis as typeof globalThis & { __ferrowHires?: Hire[] };

function reserved(): Hire[] {
  globalStore.__ferrowHires ??= [];
  return globalStore.__ferrowHires;
}

export function readDiary(today: ISODay): Hire[] {
  return [...seedDiary(today), ...reserved()];
}

export function addHire(hire: Hire): void {
  reserved().push(hire);
}
