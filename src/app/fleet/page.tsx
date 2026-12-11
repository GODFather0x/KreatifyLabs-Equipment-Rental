import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FilterForm } from "@/components/AutoSubmit";
import { MachineArt } from "@/components/MachineArt";
import { freeUnits, nextFreeWindow, windowLength } from "@/lib/availability";
import { addDays, formatDay, toDay } from "@/lib/dates";
import { CATEGORIES, DEPOTS, FLEET, getDepot, unitCount } from "@/lib/fleet";
import { formatMoney, quote } from "@/lib/pricing";
import { parseSearch, toQuery, type RawParams } from "@/lib/search";
import { readDiary } from "@/lib/store";

export const metadata: Metadata = {
  title: "Fleet availability",
  description: "Every Ferrow machine with live availability and the hire price for your dates.",
};

async function Results({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  await connection();
  const today = toDay(new Date());
  const search = parseSearch(params, today);
  const window = { start: search.start, end: search.end };
  const days = windowLength(window);
  const diary = readDiary(today);

  const results = FLEET.filter((machine) => !search.category || machine.category === search.category)
    .map((machine) => {
      const held = unitCount(machine, search.depot);
      const free = freeUnits(machine, window, diary, search.depot);
      return {
        machine,
        held,
        free: free.length,
        depots: [...new Set(free.map((unit) => unit.depot))],
        next: free.length === 0 && held > 0 ? nextFreeWindow(machine, search.start, days, diary, search.depot) : null,
        price: quote(machine, { days, delivery: false, waiver: false }).hire,
      };
    })
    .filter((result) => result.held > 0)
    .sort((a, b) =>
      search.sort === "price"
        ? a.price - b.price
        : Number(b.free > 0) - Number(a.free > 0) || a.price - b.price,
    );

  const freeCount = results.filter((result) => result.free > 0).length;
  const base = { depot: search.depot, start: search.start, end: search.end, sort: search.sort === "price" ? "price" : undefined };

  return (
    <>
      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="Filters" className="lg:sticky lg:top-6 lg:self-start">
          <FilterForm action="/fleet" className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-1">
            {search.category ? <input type="hidden" name="category" value={search.category} /> : null}
            <div>
              <label className="field-label" htmlFor="filter-start">
                On hire
              </label>
              <input
                id="filter-start"
                name="start"
                type="date"
                className="field tabular"
                defaultValue={search.start}
                min={today}
                max={addDays(today, 100)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="filter-end">
                Off hire
              </label>
              <input
                id="filter-end"
                name="end"
                type="date"
                className="field tabular"
                defaultValue={search.end}
                min={today}
                max={addDays(today, 110)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="filter-depot">
                Depot
              </label>
              <select id="filter-depot" name="depot" className="field" defaultValue={search.depot ?? ""}>
                <option value="">Any depot</option>
                {DEPOTS.map((depot) => (
                  <option key={depot.id} value={depot.id}>
                    {depot.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="filter-sort">
                Sort
              </label>
              <select id="filter-sort" name="sort" className="field" defaultValue={search.sort}>
                <option value="available">Free first</option>
                <option value="price">Lowest price</option>
              </select>
            </div>
            <noscript className="col-span-2 lg:col-span-1">
              <button type="submit" className="btn btn-quiet w-full">
                Update results
              </button>
            </noscript>
          </FilterForm>
        </aside>

        <div>
          <nav aria-label="Machine type" className="-mx-1 flex flex-wrap gap-2">
            {[{ id: undefined, name: "All machines" }, ...CATEGORIES].map((category) => {
              const active = search.category === category.id;
              return (
                <Link
                  key={category.name}
                  href={`/fleet${toQuery({ ...base, category: category.id })}`}
                  aria-current={active ? "page" : undefined}
                  scroll={false}
                  className={`flex min-h-11 items-center rounded-md border-[1.5px] px-4 text-[0.9375rem] font-medium transition-colors duration-150 ${
                    active
                      ? "border-text bg-text text-bg"
                      : "border-border-strong hover:border-text hover:bg-raised"
                  }`}
                >
                  {category.name}
                </Link>
              );
            })}
          </nav>

          <p role="status" className="mt-6 text-muted">
            <span className="font-semibold text-text">
              {freeCount} of {results.length} machines free
            </span>{" "}
            for {formatDay(search.start, "long")}
            {search.start === search.end ? "" : ` to ${formatDay(search.end, "long")}`} ({days}{" "}
            {days === 1 ? "day" : "days"}){search.depot ? ` at ${getDepot(search.depot).name}` : ""}.
            {search.explicitDates ? "" : " These are the default dates. Change them to match your job."}
          </p>

          {results.length === 0 ? (
            <div className="mt-8 rounded-lg border border-border bg-surface p-8">
              <h2 className="text-heading">Nothing of that type is held at this depot</h2>
              <p className="mt-2 text-muted">Other depots can deliver to you. Widen the search to see them.</p>
              <Link href={`/fleet${toQuery({ ...base, depot: undefined, category: search.category })}`} className="btn btn-quiet mt-5">
                Search all depots
              </Link>
            </div>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map(({ machine, free, depots, next, price }) => {
                const href = `/fleet/${machine.slug}${toQuery({ start: search.start, end: search.end, depot: search.depot })}`;
                return (
                  <li key={machine.slug} className="flex">
                    <Link
                      href={href}
                      className="group flex w-full flex-col rounded-lg border border-border bg-surface transition-[border-color,background-color] duration-200 hover:border-border-strong hover:bg-raised"
                    >
                      <span className="relative block px-4 pt-4">
                        <span className="tabular absolute left-4 top-4 font-mono text-xs text-muted">{machine.code}</span>
                        <MachineArt kind={machine.art} scale={machine.artScale} className="mx-auto h-36 w-full" />
                      </span>
                      <span className="flex flex-1 flex-col p-4 pt-3">
                        <span className="font-display text-lg font-bold leading-snug [font-stretch:112%]">
                          {machine.name}
                        </span>
                        <span className="mt-1 text-[0.9375rem] text-muted">{machine.headline}</span>
                        <span className="mt-auto flex items-end justify-between gap-3 pt-4">
                          {free > 0 ? (
                            <span className="text-sm">
                              <span className="flex items-center gap-1.5 font-semibold text-ok">
                                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                                  <path d="M2.5 7.5 5.5 10.5 11.5 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                {free} free
                              </span>
                              <span className="text-muted">{depots.map((id) => getDepot(id).name).join(", ")}</span>
                            </span>
                          ) : (
                            <span className="text-sm">
                              <span className="block font-semibold">Out on hire</span>
                              <span className="text-muted">
                                {next ? `Next free ${formatDay(next.start)}` : "No gap in the next 90 days"}
                              </span>
                            </span>
                          )}
                          <span className="text-right">
                            <span className="tabular block font-mono text-lg font-medium leading-tight">
                              {formatMoney(price, true)}
                            </span>
                            <span className="text-sm text-muted">
                              {days} {days === 1 ? "day" : "days"}, ex VAT
                            </span>
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function ResultsFallback() {
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10" role="status" aria-label="Loading availability">
      <div className="skeleton h-40 lg:h-80" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-80" />
        ))}
      </div>
    </div>
  );
}

export default function FleetPage({ searchParams }: PageProps<"/fleet">) {
  return (
    <div className="container-page pt-8 sm:pt-12">
      <h1 className="text-title">Fleet availability</h1>
      <Suspense fallback={<ResultsFallback />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
