import { addDays, type ISODay } from "./dates";
import { DEPOTS, FLEET, type DepotId, type Machine } from "./fleet";

export interface Unit {
  /** Asset code painted on the machine, for example EX18-L2. */
  id: string;
  machine: string;
  depot: DepotId;
}

export interface Hire {
  unit: string;
  start: ISODay;
  /** Last day on hire, inclusive. */
  end: ISODay;
}

/** Small deterministic PRNG so the yard diary is identical on server and client. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let value = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function unitsFor(machine: Machine): Unit[] {
  return DEPOTS.flatMap((depot) =>
    Array.from({ length: machine.units[depot.id] ?? 0 }, (_, index) => ({
      id: `${machine.code}-${depot.name[0]}${depot.name[1].toUpperCase()}${index + 1}`,
      machine: machine.slug,
      depot: depot.id,
    })),
  );
}

export const DIARY_DAYS = 120;

/**
 * The yard diary: existing hires for every unit, generated from a seed and the anchor day.
 * A production build would read this from the hire desk database instead.
 */
export function seedDiary(today: ISODay): Hire[] {
  const hires: Hire[] = [];
  for (const machine of FLEET) {
    for (const unit of unitsFor(machine)) {
      const random = mulberry32(hash(`${unit.id}:${today.slice(0, 7)}`));
      let cursor = -Math.floor(random() * 5);
      while (cursor < DIARY_DAYS) {
        const length = 2 + Math.floor(random() * 9);
        const gap = 1 + Math.floor(random() * 8);
        if (cursor + length > 0) {
          hires.push({ unit: unit.id, start: addDays(today, cursor), end: addDays(today, cursor + length - 1) });
        }
        cursor += length + gap;
      }
    }
  }
  return hires;
}
