"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { dailyFree, freeUnits, windowLength } from "@/lib/availability";
import type { Hire } from "@/lib/bookings";
import { addDays, diffDays, formatDay, maxDay, minDay, weekdayIndex, type ISODay } from "@/lib/dates";
import { CATEGORIES, DEPOTS, FLEET, isDepotId, unitCount, type DepotId } from "@/lib/fleet";
import { formatMoney, quote } from "@/lib/pricing";
import { toQuery, validWindow } from "@/lib/search";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { MachineArt } from "./MachineArt";

const BOARD_DAYS = 14;
const BOARD_MACHINES = [
  "mini-excavator-1-8t",
  "tracked-excavator-8t",
  "telehandler-7m",
  "scissor-lift-8m-electric",
  "site-dumper-3t",
  "generator-60kva",
];

interface HireFinderProps {
  today: ISODay;
  diary: Hire[];
}

/**
 * The search form and the yard diary share one hire window. Drag across the day strip (or use the
 * date fields) and every row answers the same question: is one free for those days, and what does it cost.
 */
export function HireFinder({ today, diary }: HireFinderProps) {
  const router = useRouter();
  const [start, setStart] = useState(addDays(today, 1));
  const [end, setEnd] = useState(addDays(today, 3));
  const [depot, setDepot] = useState<DepotId | "">("");
  const [category, setCategory] = useState("");
  const [dateError, setDateError] = useState("");
  const dragAnchor = useRef<ISODay | null>(null);
  const keyAnchor = useRef<ISODay | null>(null);

  const days = useMemo(() => Array.from({ length: BOARD_DAYS }, (_, i) => addDays(today, i)), [today]);
  const scope = depot || undefined;
  const window_ = useMemo(() => ({ start, end }), [start, end]);
  const length = windowLength(window_);

  const rows = useMemo(
    () =>
      BOARD_MACHINES.map((slug) => FLEET.find((machine) => machine.slug === slug)!).map((machine) => {
        const total = unitCount(machine, scope);
        return {
          machine,
          total,
          free: dailyFree(machine, today, BOARD_DAYS, diary, scope),
          freeForWindow: freeUnits(machine, window_, diary, scope).length,
          price: quote(machine, { days: Math.min(length, 56), delivery: false, waiver: false }).hire,
        };
      }),
    [diary, scope, today, window_, length],
  );

  const setWindow = (a: ISODay, b: ISODay) => {
    setStart(minDay(a, b));
    setEnd(maxDay(a, b));
    setDateError("");
  };

  const dayFromPoint = (x: number, y: number): ISODay | null => {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-day]");
    return target?.dataset.day ?? null;
  };

  const query = toQuery({ category, depot, start, end });
  const windowLabel =
    start === end ? formatDay(start, "long") : `${formatDay(start, "long")} to ${formatDay(end, "long")}`;

  return (
    <>
      <div className="[grid-area:form]">
        <form
          className="grid grid-cols-2 gap-x-3 gap-y-4"
          action="/fleet"
          onSubmit={(event) => {
            event.preventDefault();
            if (!validWindow(start, end, today)) {
              setDateError("Pick an off-hire date on or after the on-hire date, within 8 weeks.");
              return;
            }
            router.push(`/fleet${query}`);
          }}
        >
          <div>
            <label className="field-label" htmlFor="finder-category">
              Machine
            </label>
            <select
              id="finder-category"
              name="category"
              className="field"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Any machine</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="finder-depot">
              Depot
            </label>
            <select
              id="finder-depot"
              name="depot"
              className="field"
              value={depot}
              onChange={(event) => setDepot(isDepotId(event.target.value) ? event.target.value : "")}
            >
              <option value="">Any depot</option>
              {DEPOTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="finder-start">
              On hire
            </label>
            <input
              id="finder-start"
              name="start"
              type="date"
              className="field tabular"
              min={today}
              max={addDays(today, 100)}
              value={start}
              required
              aria-invalid={dateError ? true : undefined}
              aria-describedby={dateError ? "finder-date-error" : undefined}
              onChange={(event) => {
                const value = event.target.value;
                if (!value) return;
                setStart(value);
                if (value > end) setEnd(value);
                setDateError("");
              }}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="finder-end">
              Off hire
            </label>
            <input
              id="finder-end"
              name="end"
              type="date"
              className="field tabular"
              min={start}
              max={addDays(today, 110)}
              value={end}
              required
              aria-invalid={dateError ? true : undefined}
              aria-describedby={dateError ? "finder-date-error" : undefined}
              onChange={(event) => {
                const value = event.target.value;
                if (!value) return;
                setEnd(value);
                if (value < start) setStart(value);
                setDateError("");
              }}
            />
          </div>
          {dateError ? (
            <p id="finder-date-error" role="alert" className="field-error col-span-2 !mt-0">
              {dateError}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary col-span-2">
            Show what is free
          </button>
        </form>

        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
          {[
            [String(FLEET.length), "machine types"],
            [String(FLEET.reduce((sum, machine) => sum + unitCount(machine), 0)), "units in the fleet"],
            ["15:00", "cut-off for next day"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="tabular font-display text-3xl font-bold [font-stretch:112%]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section
        aria-labelledby="yard-diary-title"
        className="on-board panel relative p-3 text-board-text [grid-area:board] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="yard-diary-title" className="text-heading">
            Yard diary
          </h2>
          <p className="text-sm text-board-muted">Drag across the days to set your hire window</p>
        </div>

        <div
          role="group"
          aria-label="Hire window, coming days"
          className="mt-4 grid touch-none select-none grid-cols-6 gap-0.5 min-[390px]:grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] sm:gap-1"
          onPointerDown={(event) => {
            const day = dayFromPoint(event.clientX, event.clientY);
            if (!day) return;
            dragAnchor.current = day;
            keyAnchor.current = null;
            event.currentTarget.setPointerCapture(event.pointerId);
            setWindow(day, day);
          }}
          onPointerMove={(event) => {
            if (!dragAnchor.current) return;
            const day = dayFromPoint(event.clientX, event.clientY);
            if (day) setWindow(dragAnchor.current, day);
          }}
          onPointerUp={() => {
            dragAnchor.current = null;
          }}
          onPointerCancel={() => {
            dragAnchor.current = null;
          }}
        >
          {days.map((day, index) => {
            const selected = day >= start && day <= end;
            const weekend = weekdayIndex(day) > 4;
            return (
              <button
                key={day}
                type="button"
                data-day={day}
                aria-pressed={selected}
                aria-label={formatDay(day, "long")}
                onClick={(event) => {
                  // Pointer input is handled by the drag above. This covers keyboards and switch devices.
                  if (event.detail !== 0) return;
                  if (keyAnchor.current) {
                    setWindow(keyAnchor.current, day);
                    keyAnchor.current = null;
                  } else {
                    setWindow(day, day);
                    keyAnchor.current = day;
                  }
                }}
                className={`${index >= 7 ? "hidden sm:flex" : index === 6 ? "hidden min-[390px]:flex" : "flex"} min-h-12 flex-col items-center justify-center rounded-sm text-sm ${
                  selected
                    ? "bg-accent font-semibold text-accent-contrast"
                    : `bg-board-raised ${weekend ? "text-board-muted" : "text-board-text"}`
                }`}
              >
                <span aria-hidden="true" className="text-xs leading-none">
                  {formatDay(day, "weekday").slice(0, 2)}
                </span>
                <span aria-hidden="true" className="tabular mt-1 font-mono leading-none">
                  {day.slice(8)}
                </span>
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="mt-3 text-sm text-board-muted">
          <span className="font-medium text-board-text">{windowLabel}</span>, {length} {length === 1 ? "day" : "days"}
          {depot ? `, ${DEPOTS.find((item) => item.id === depot)!.name} depot` : ", all depots"}
        </p>

        <ul className="mt-2 divide-y divide-board-line border-t border-board-line">
          {rows.map(({ machine, total, free, freeForWindow, price }, rowIndex) => {
            const available = freeForWindow > 0;
            return (
              <li key={machine.slug}>
                <Link
                  href={`/fleet/${machine.slug}${toQuery({ start, end, depot })}`}
                  prefetch={false}
                  className="group -mx-2 block rounded-md px-2 py-3 transition-colors duration-150 hover:bg-board-raised"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-3">
                      <MachineArt kind={machine.art} className="h-10 w-[3.75rem] shrink-0" />
                      <span className="truncate font-medium">{machine.name}</span>
                    </span>
                    <span className="flex shrink-0 items-baseline gap-3 text-sm">
                      {total === 0 ? (
                        <span className="text-board-muted">Not held here</span>
                      ) : available ? (
                        <>
                          <span className="tabular flex items-center gap-1.5 font-medium text-ok">
                            <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.4} aria-hidden="true" />
                            {freeForWindow} free
                            {length > 1 ? <span className="hidden sm:inline"> all {length} days</span> : null}
                          </span>
                          <span className="tabular font-mono text-base font-medium text-board-text">
                            {formatMoney(price, true)}
                          </span>
                        </>
                      ) : (
                        <span className="text-board-muted">None free{length > 1 ? <span className="hidden sm:inline"> all {length} days</span> : null}</span>
                      )}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-2 grid grid-cols-6 gap-0.5 min-[390px]:grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] sm:gap-1"
                  >
                    {free.map((count, dayIndex) => {
                      const day = days[dayIndex];
                      const inWindow = day >= start && day <= end;
                      const busy = total > 0 && count === 0;
                      return (
                        <span
                          key={day}
                          style={{ "--row": rowIndex } as React.CSSProperties}
                          className={`${dayIndex >= 7 ? "hidden sm:block" : dayIndex === 6 ? "hidden min-[390px]:block" : "block"} h-2.5 rounded-[2px] ${
                            busy ? "cell-busy lane-in" : total === 0 ? "bg-board-raised" : "bg-board-line"
                          } ${inWindow ? (busy ? "outline outline-1 outline-board-muted" : "!bg-accent") : ""}`}
                        />
                      );
                    })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-board-muted">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-5 rounded-[2px] bg-accent" /> Your window
            </span>
            <span>Prices are hire only, ex VAT</span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="cell-busy h-2.5 w-5 rounded-[2px]" /> All units out
            </span>
          </p>
          <Link href={`/fleet${query}`} className="link flex min-h-11 items-center text-board-text">
            See all {FLEET.length} machines for {diffDays(start, end) + 1 === 1 ? "this day" : "these dates"}
          </Link>
        </div>
      </section>
    </>
  );
}
