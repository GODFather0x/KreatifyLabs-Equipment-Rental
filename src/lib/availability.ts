import { addDays, diffDays, eachDay, type ISODay } from "./dates";
import { unitsFor, type Hire, type Unit } from "./bookings";
import type { DepotId, Machine } from "./fleet";

export interface Window {
  start: ISODay;
  end: ISODay;
}

export function overlaps(hire: Window, window: Window): boolean {
  return hire.start <= window.end && hire.end >= window.start;
}

export function scopedUnits(machine: Machine, depot?: DepotId): Unit[] {
  const units = unitsFor(machine);
  return depot ? units.filter((unit) => unit.depot === depot) : units;
}

/** Units that are free for every day of the window. A hire needs one machine for the whole period. */
export function freeUnits(machine: Machine, window: Window, diary: Hire[], depot?: DepotId): Unit[] {
  const units = scopedUnits(machine, depot);
  const busy = new Set(
    diary.filter((hire) => overlaps(hire, window)).map((hire) => hire.unit),
  );
  return units.filter((unit) => !busy.has(unit.id));
}

/** Free unit count for each day, used to draw diaries and calendars. */
export function dailyFree(
  machine: Machine,
  start: ISODay,
  days: number,
  diary: Hire[],
  depot?: DepotId,
): number[] {
  const units = scopedUnits(machine, depot);
  const ids = new Set(units.map((unit) => unit.id));
  const counts = new Array<number>(days).fill(units.length);
  for (const hire of diary) {
    if (!ids.has(hire.unit)) continue;
    const from = Math.max(0, diffDays(start, hire.start));
    const to = Math.min(days - 1, diffDays(start, hire.end));
    for (let i = from; i <= to; i += 1) counts[i] -= 1;
  }
  return counts;
}

/** First window of the same length, starting on or after `from`, that one unit can cover. */
export function nextFreeWindow(
  machine: Machine,
  from: ISODay,
  length: number,
  diary: Hire[],
  depot?: DepotId,
  horizon = 90,
): Window | null {
  for (let offset = 0; offset < horizon; offset += 1) {
    const start = addDays(from, offset);
    const window = { start, end: addDays(start, length - 1) };
    if (freeUnits(machine, window, diary, depot).length > 0) return window;
  }
  return null;
}

export function windowLength(window: Window): number {
  return eachDay(window.start, window.end).length;
}
