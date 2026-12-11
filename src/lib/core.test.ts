import { describe, expect, it } from "vitest";
import { dailyFree, freeUnits, nextFreeWindow } from "./availability";
import { seedDiary, unitsFor, type Hire } from "./bookings";
import { addDays, addMonths, daysInMonth, diffDays, eachDay, isDay, weekdayIndex } from "./dates";
import { FLEET, getMachine } from "./fleet";
import { quote } from "./pricing";
import { parseSearch, validWindow } from "./search";

const today = "2026-12-11";
const digger = getMachine("mini-excavator-1-8t")!;

describe("dates", () => {
  it("validates real calendar days only", () => {
    expect(isDay("2026-02-28")).toBe(true);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("11/12/2026")).toBe(false);
  });
  it("crosses month and year boundaries", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(diffDays("2026-12-30", "2027-01-02")).toBe(3);
    expect(eachDay("2026-12-30", "2027-01-01")).toHaveLength(3);
    expect(addMonths("2026-12-11", 1)).toBe("2027-01-01");
    expect(daysInMonth("2028-02-10")).toBe(29);
    expect(weekdayIndex("2026-12-14")).toBe(0);
  });
});

describe("pricing", () => {
  it("charges day rate for short hires", () => {
    const result = quote(digger, { days: 3, delivery: false, waiver: false });
    expect(result.hire).toBe(3 * 9500);
    expect(result.total).toBe(Math.round(3 * 9500 * 1.2));
  });
  it("caps extra days at one weekly rate", () => {
    const result = quote(digger, { days: 5, delivery: false, waiver: false });
    expect(result.cappedAtWeek).toBe(true);
    expect(result.hire).toBe(34000);
  });
  it("adds transport both ways, waiver on hire only, then VAT", () => {
    const result = quote(digger, { days: 8, delivery: true, waiver: true });
    expect(result.hire).toBe(34000 + 9500);
    expect(result.transport).toBe(9000);
    expect(result.waiver).toBe(Math.round(43500 * 0.12));
    expect(result.total).toBe(result.net + result.vat);
  });
  it("rejects impossible lengths", () => {
    expect(() => quote(digger, { days: 0, delivery: false, waiver: false })).toThrow(RangeError);
    expect(() => quote(digger, { days: 2.5, delivery: false, waiver: false })).toThrow(RangeError);
  });
});

describe("availability", () => {
  const units = unitsFor(digger);
  const diary: Hire[] = [
    { unit: units[0].id, start: "2026-12-12", end: "2026-12-14" },
    { unit: units[1].id, start: "2026-12-14", end: "2026-12-16" },
  ];
  it("needs one unit free for the whole window", () => {
    const free = freeUnits(digger, { start: "2026-12-13", end: "2026-12-15" }, diary);
    expect(free.map((unit) => unit.id)).not.toContain(units[0].id);
    expect(free.map((unit) => unit.id)).not.toContain(units[1].id);
    expect(free).toHaveLength(units.length - 2);
  });
  it("treats the off-hire day as taken", () => {
    const free = freeUnits(digger, { start: "2026-12-14", end: "2026-12-14" }, diary, units[0].depot);
    expect(free.map((unit) => unit.id)).not.toContain(units[0].id);
  });
  it("counts free units per day", () => {
    const counts = dailyFree(digger, "2026-12-12", 5, diary);
    const n = units.length;
    expect(counts).toEqual([n - 1, n - 1, n - 2, n - 1, n - 1]);
  });
  it("finds the next window a single unit can cover", () => {
    const one = { ...digger, units: { leeds: 1 } };
    const single: Hire[] = [{ unit: unitsFor(one)[0].id, start: "2026-12-12", end: "2026-12-20" }];
    expect(nextFreeWindow(one, "2026-12-12", 3, single)).toEqual({ start: "2026-12-21", end: "2026-12-23" });
  });
  it("seeds the same diary for the same day and never books a unit twice", () => {
    const a = seedDiary(today);
    expect(a).toEqual(seedDiary(today));
    for (const machine of FLEET) {
      for (const unit of unitsFor(machine)) {
        const hires = a.filter((hire) => hire.unit === unit.id).sort((x, y) => x.start.localeCompare(y.start));
        for (let i = 1; i < hires.length; i += 1) expect(hires[i].start > hires[i - 1].end).toBe(true);
      }
    }
  });
});

describe("search parameters", () => {
  it("falls back to a default window for hostile input", () => {
    const search = parseSearch({ start: "<script>", end: "2020-01-01", depot: "moon", category: ["access", "x"] }, today);
    expect(search.explicitDates).toBe(false);
    expect(search.start).toBe("2026-12-12");
    expect(search.depot).toBeUndefined();
    expect(search.category).toBe("access");
  });
  it("rejects past, reversed and over-long windows", () => {
    expect(validWindow("2026-12-10", "2026-12-12", today)).toBeNull();
    expect(validWindow("2026-12-14", "2026-12-12", today)).toBeNull();
    expect(validWindow("2026-12-12", "2027-03-01", today)).toBeNull();
    expect(validWindow("2026-12-12", "2026-12-12", today)).toEqual({ start: "2026-12-12", end: "2026-12-12" });
  });
});
