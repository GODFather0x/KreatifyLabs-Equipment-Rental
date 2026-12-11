import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { HirePlanner } from "@/components/HirePlanner";
import { MachineArt } from "@/components/MachineArt";
import { unitsFor } from "@/lib/bookings";
import { toDay } from "@/lib/dates";
import { CATEGORIES, FLEET, getMachine, unitCount, type Machine } from "@/lib/fleet";
import { formatMoney } from "@/lib/pricing";
import { parseSearch, type RawParams } from "@/lib/search";
import { readDiary } from "@/lib/store";

export function generateStaticParams() {
  return FLEET.map((machine) => ({ slug: machine.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fleet/[slug]">): Promise<Metadata> {
  const machine = getMachine((await params).slug);
  if (!machine) return { title: "Machine not found" };
  return {
    title: `${machine.name} hire`,
    description: `${machine.summary} From ${formatMoney(machine.dayRate, true)} a day.`,
  };
}

async function Planner({ machine, searchParams }: { machine: Machine; searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  await connection();
  const today = toDay(new Date());
  const search = parseSearch(params, today);
  const ids = new Set(unitsFor(machine).map((unit) => unit.id));
  const diary = readDiary(today).filter((hire) => ids.has(hire.unit));
  return (
    <HirePlanner
      machine={machine}
      today={today}
      diary={diary}
      initial={{ start: search.start, end: search.end, depot: search.depot }}
    />
  );
}

export default async function MachinePage({ params, searchParams }: PageProps<"/fleet/[slug]">) {
  const machine = getMachine((await params).slug);
  if (!machine) notFound();
  const category = CATEGORIES.find((item) => item.id === machine.category)!;

  return (
    <div className="container-page pt-6 sm:pt-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <li>
            <Link href="/fleet" className="link flex min-h-11 min-w-11 items-center">
              Fleet
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/fleet?category=${category.id}`} className="link flex min-h-11 items-center">
              {category.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text">
            {machine.name}
          </li>
        </ol>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        <div>
          <div className="tile relative px-6 py-8 sm:py-12">
            <span className="tabular absolute left-5 top-4 font-mono text-sm text-muted">{machine.code}</span>
            <span className="absolute right-5 top-4 text-sm text-muted">{machine.power}</span>
            <MachineArt
              kind={machine.art}
              scale={machine.artScale}
              label={`Side view drawing of the ${machine.name}, ${machine.size.length} long and ${machine.size.height} high`}
              size={machine.size}
              className="mx-auto h-48 w-full max-w-xl sm:h-72"
            />
          </div>
          <h1 className="mt-8 text-title">{machine.name}</h1>
          <p className="mt-3 text-xl text-muted">{machine.headline}</p>
          <p className="mt-4 max-w-prose">{machine.summary}</p>
          <p className="tabular mt-4">
            <span className="font-mono text-lg font-medium">{formatMoney(machine.dayRate, true)}</span>{" "}
            <span className="text-muted">a day,</span>{" "}
            <span className="font-mono text-lg font-medium">{formatMoney(machine.weekRate, true)}</span>{" "}
            <span className="text-muted">a week, ex VAT. {unitCount(machine)} units in the fleet.</span>
          </p>
        </div>

        <div className="lg:row-span-2">
          <div className="lg:sticky lg:top-6">
            <Suspense fallback={<div className="skeleton h-[40rem]" role="status" aria-label="Loading the diary" />}>
              <Planner machine={machine} searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <div className="grid gap-10">
          <section aria-labelledby="spec-title">
            <h2 id="spec-title" className="text-heading">
              Specification
            </h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {machine.specs.map((spec) => (
                <div key={spec.label} className="flex items-baseline justify-between gap-6 py-3">
                  <dt className="text-muted">{spec.label}</dt>
                  <dd className="spec-value text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="jobs-title">
            <h2 id="jobs-title" className="text-heading">
              Good for
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {machine.goodFor.map((job) => (
                <li key={job} className="rounded-md border border-border bg-surface px-3 py-2 text-[0.9375rem]">
                  {job}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
