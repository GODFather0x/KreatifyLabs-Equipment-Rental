"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { dailyFree, freeUnits, nextFreeWindow, windowLength } from "@/lib/availability";
import type { Hire } from "@/lib/bookings";
import {
  addDays,
  addMonths,
  daysInMonth,
  diffDays,
  formatDay,
  startOfMonth,
  weekdayIndex,
  type ISODay,
} from "@/lib/dates";
import { DEPOTS, getDepot, type DepotId, type Machine } from "@/lib/fleet";
import { formatMoney, MAX_HIRE_DAYS, quote } from "@/lib/pricing";
import { toQuery } from "@/lib/search";
import { Money } from "./Money";

const HORIZON = 110;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface HirePlannerProps {
  machine: Machine;
  today: ISODay;
  diary: Hire[];
  initial: { start: ISODay; end: ISODay; depot?: DepotId };
}

export function HirePlanner({ machine, today, diary, initial }: HirePlannerProps) {
  const router = useRouter();
  const heldAt = DEPOTS.filter((depot) => (machine.units[depot.id] ?? 0) > 0);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [depot, setDepot] = useState<DepotId | "">(
    initial.depot && (machine.units[initial.depot] ?? 0) > 0 ? initial.depot : "",
  );
  const scope = depot || undefined;
  const [awaitingEnd, setAwaitingEnd] = useState(false);
  const [month, setMonth] = useState(startOfMonth(initial.start));
  const grid = useRef<HTMLDivElement>(null);

  const lastDay = addDays(today, HORIZON);
  const free = useMemo(() => dailyFree(machine, today, HORIZON + 1, diary, scope), [machine, today, diary, scope]);
  const freeOn = (day: ISODay) => free[diffDays(today, day)] ?? 0;

  const window_ = { start, end };
  const days = windowLength(window_);
  const unitsFree = freeUnits(machine, window_, diary, scope);
  const freeDepots = [...new Set(unitsFree.map((unit) => unit.depot))];
  const bookingDepot = depot || freeDepots[0];
  const tooLong = days > MAX_HIRE_DAYS;
  const bookable = unitsFree.length > 0 && !tooLong && !awaitingEnd;
  const price = quote(machine, { days: Math.min(days, MAX_HIRE_DAYS), delivery: false, waiver: false });
  const suggestion = unitsFree.length === 0 && !tooLong ? nextFreeWindow(machine, start, days, diary, scope) : null;

  const sync = (next: { start: ISODay; end: ISODay; depot: DepotId | "" }) => {
    router.replace(`/fleet/${machine.slug}${toQuery(next)}`, { scroll: false });
  };

  const choose = (day: ISODay) => {
    if (awaitingEnd && day >= start) {
      setEnd(day);
      setAwaitingEnd(false);
      sync({ start, end: day, depot });
    } else {
      setStart(day);
      setEnd(day);
      setAwaitingEnd(true);
    }
  };

  const applyWindow = (window: { start: ISODay; end: ISODay }) => {
    setStart(window.start);
    setEnd(window.end);
    setAwaitingEnd(false);
    setMonth(startOfMonth(window.start));
    sync({ ...window, depot });
  };

  const monthDays = Array.from({ length: daysInMonth(month) }, (_, i) => addDays(month, i));
  const canGoBack = month > startOfMonth(today);
  const canGoForward = addMonths(month, 1) <= lastDay;

  const moveFocus = (day: ISODay, delta: number) => {
    const target = addDays(day, delta);
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${target}"]:not(:disabled)`)?.focus();
  };

  const breakdown =
    price.weeks > 0
      ? `${price.weeks} ${price.weeks === 1 ? "week" : "weeks"}${
          price.extraDays ? ` and ${price.extraDays} ${price.extraDays === 1 ? "day" : "days"}` : ""
        }`
      : `${price.days} ${price.days === 1 ? "day" : "days"}${price.cappedAtWeek ? ", charged as one week" : ""}`;

  return (
    <section aria-labelledby="planner-title" className="rounded-lg border border-border bg-raised p-5 shadow-raised sm:p-6">
      <h2 id="planner-title" className="text-heading">
        Check the diary
      </h2>

      <div className="mt-4">
        <label className="field-label" htmlFor="planner-depot">
          Hire from
        </label>
        <select
          id="planner-depot"
          className="field"
          value={depot}
          onChange={(event) => {
            const value = heldAt.find((item) => item.id === event.target.value)?.id ?? "";
            setDepot(value);
            if (!awaitingEnd) sync({ start, end, depot: value });
          }}
        >
          <option value="">Any depot ({heldAt.reduce((sum, item) => sum + (machine.units[item.id] ?? 0), 0)} units)</option>
          {heldAt.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} depot ({machine.units[item.id]} {machine.units[item.id] === 1 ? "unit" : "units"})
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          className="btn btn-quiet !min-h-11 !w-11 !p-0"
          aria-label="Previous month"
          disabled={!canGoBack}
          onClick={() => setMonth(addMonths(month, -1))}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <p aria-live="polite" className="font-semibold">
          {formatDay(month, "month")}
        </p>
        <button
          type="button"
          className="btn btn-quiet !min-h-11 !w-11 !p-0"
          aria-label="Next month"
          disabled={!canGoForward}
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-xs text-muted" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>
      <div
        key={month}
        ref={grid}
        role="group"
        aria-label={`${formatDay(month, "month")}, choose on-hire and off-hire days`}
        className="step-in grid grid-cols-7 gap-y-1"
      >
        {monthDays.map((day, index) => {
          const outOfRange = day < today || day > lastDay;
          const count = outOfRange ? 0 : freeOn(day);
          const booked = !outOfRange && count === 0;
          const selected = day >= start && day <= end;
          const edge = day === start || day === end;
          const label = `${formatDay(day, "full")}, ${
            outOfRange ? "not bookable" : booked ? "all units out on hire" : `${count} free`
          }`;
          return (
            <button
              key={day}
              type="button"
              data-day={day}
              disabled={outOfRange || booked}
              aria-pressed={selected}
              aria-label={label}
              style={index === 0 ? { gridColumnStart: weekdayIndex(day) + 1 } : undefined}
              onClick={() => choose(day)}
              onKeyDown={(event) => {
                const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
                if (!delta) return;
                event.preventDefault();
                moveFocus(day, delta);
              }}
              className={`tabular relative flex aspect-square min-h-11 items-center justify-center text-[0.9375rem] transition-colors duration-150 ${
                selected
                  ? `${edge ? "bg-accent font-semibold text-accent-contrast" : "bg-accent-soft"} ${day === start ? "rounded-l-md" : ""} ${day === end ? "rounded-r-md" : ""}`
                  : outOfRange
                    ? "text-border-strong"
                    : booked
                      ? "day-booked rounded-md text-muted line-through"
                      : "rounded-md hover:bg-surface"
              }`}
            >
              {Number(day.slice(8))}
              {!selected && !outOfRange && !booked && count === 1 ? (
                <span aria-hidden="true" className="absolute bottom-1.5 h-1 w-1 rounded-full bg-accent-ink" />
              ) : null}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="day-booked h-3.5 w-3.5 rounded-sm border border-border" /> All units out
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-ink" /> Last unit
        </span>
      </p>

      <div className="mt-5 border-t border-border pt-5" aria-live="polite">
        {awaitingEnd ? (
          <p>
            <span className="font-semibold">On hire {formatDay(start, "long")}.</span>{" "}
            <span className="text-muted">Now choose the off-hire day.</span>
          </p>
        ) : (
          <>
            <p className="font-semibold">
              {formatDay(start, "long")}
              {start === end ? "" : ` to ${formatDay(end, "long")}`}
            </p>
            {tooLong ? (
              <p className="mt-2 text-danger">
                Online hires run up to {MAX_HIRE_DAYS / 7} weeks. Call the hire desk for a long-term rate.
              </p>
            ) : unitsFree.length > 0 ? (
              <p className="mt-1 flex items-center gap-1.5 text-ok">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M2.5 7.5 5.5 10.5 11.5 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="font-medium">
                  {unitsFree.length} free for the whole window at {freeDepots.map((id) => getDepot(id).name).join(", ")}
                </span>
              </p>
            ) : (
              <div className="mt-2 rounded-md bg-danger-soft p-3">
                <p className="font-medium text-danger">No single unit is free for every one of those days.</p>
                {suggestion ? (
                  <button type="button" className="link mt-1 min-h-11 text-left font-medium" onClick={() => applyWindow(suggestion)}>
                    Use {formatDay(suggestion.start, "long")} to {formatDay(suggestion.end, "long")} instead
                  </button>
                ) : (
                  <p className="mt-1 text-muted">Try another depot or a shorter window.</p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {!awaitingEnd && !tooLong ? (
        <dl className="mt-4 space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Hire, {breakdown}</dt>
            <dd className="spec-value">{formatMoney(price.hire)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">VAT at 20%</dt>
            <dd className="spec-value">{formatMoney(price.vat)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
            <dt className="font-semibold">Total before transport</dt>
            <dd>
              <Money pence={price.total} className="font-mono text-xl font-medium" />
            </dd>
          </div>
        </dl>
      ) : null}

      {bookable ? (
        <Link href={`/book${toQuery({ machine: machine.slug, depot: bookingDepot, start, end })}`} className="btn btn-primary mt-5 w-full">
          Reserve these dates
        </Link>
      ) : (
        <button type="button" className="btn btn-primary mt-5 w-full" aria-disabled="true" aria-describedby="planner-hint">
          Reserve these dates
        </button>
      )}
      <p id="planner-hint" className="mt-3 text-sm text-muted">
        {bookable
          ? "Delivery and damage waiver are chosen at the next step. Nothing is charged online."
          : "Choose a window with a free unit to reserve."}
      </p>
    </section>
  );
}
