import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { HireFinder } from "@/components/HireFinder";
import { MachineArt } from "@/components/MachineArt";
import { ScrollSequence } from "@/components/ScrollSequence";
import AnimatedContent from "@/components/react-bits/AnimatedContent";
import SplitText from "@/components/react-bits/SplitText";
import { addDays, toDay } from "@/lib/dates";
import { CATEGORIES, DEPOTS, FLEET, unitCount } from "@/lib/fleet";
import { formatMoney } from "@/lib/pricing";
import { readDiary } from "@/lib/store";

async function LiveFinder() {
  await connection();
  const today = toDay(new Date());
  const horizon = addDays(today, 14);
  const diary = readDiary(today).filter((hire) => hire.start <= horizon);
  return <HireFinder today={today} diary={diary} />;
}

function FinderFallback() {
  return (
    <>
      <div className="[grid-area:form]">
        <Link href="/fleet" className="btn btn-primary">
          Show what is free
        </Link>
        <div className="skeleton mt-4 min-h-[19rem]" />
      </div>
      <div
        className="skeleton min-h-[46rem] [grid-area:board] lg:min-h-[44rem]"
        role="status"
        aria-label="Loading the yard diary"
      />
    </>
  );
}

const YARD_BEATS = [
  {
    at: 0.12,
    title: "Walk round it before you book",
    body: "Every machine is checked and fuelled in the yard the day before it goes out.",
  },
  {
    at: 0.5,
    title: "The unit you reserve is the unit you get",
    body: "Your booking holds one numbered machine at one depot for the whole window, not a place in a queue.",
  },
  {
    at: 0.88,
    title: "On site the next working day",
    body: "Reserve by 15:00 and it is delivered, or collect it from the depot holding your unit.",
  },
];

const STEPS = [
  {
    title: "Pick your dates",
    body: "Every machine shows its own diary. If one unit is free for the whole window, you can have it.",
  },
  {
    title: "Reserve online",
    body: "The price is worked out before you commit: hire, transport, damage waiver and VAT, line by line.",
  },
  {
    title: "Delivered or collected",
    body: "Reserve by 15:00 for next working day delivery, or collect from the depot holding your unit.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="container-page relative pt-10 sm:pt-16">
        <div aria-hidden="true" className="glow -left-40 top-10 h-80 w-80 bg-accent opacity-[0.16]" />
        <div aria-hidden="true" className="glow right-0 top-40 h-96 w-96 bg-[#3d6bff] opacity-[0.12]" />
        <div className="hero-grid relative">
          <div className="[grid-area:intro]">
            <h1 className="text-display">Hire plant without the phone tag.</h1>
            <p className="mt-5 max-w-md text-lg text-muted">
              Live availability across four depots, priced before you book.
            </p>
          </div>
          <Suspense fallback={<FinderFallback />}>
            <LiveFinder />
          </Suspense>
        </div>
      </section>

      <div className="mt-24">
        <ScrollSequence
          base="/sequences/yard"
          count={120}
          alt="An orange 1.8 tonne mini excavator standing on a wet concrete hire yard at dusk"
          heading="Ready in the yard"
          beats={YARD_BEATS}
        />
      </div>

      <section aria-labelledby="fleet-title" className="container-page mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="fleet-title" className="text-title">
            The fleet, by job
          </h2>
          <Link href="/fleet" className="link flex min-h-11 items-center font-medium">
            All {FLEET.length} machines
          </Link>
        </div>
        <AnimatedContent distance={24} duration={0.5} stagger={0.06} ease="power3.out">
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => {
              const machines = FLEET.filter((machine) => machine.category === category.id);
              const from = Math.min(...machines.map((machine) => machine.dayRate));
              const units = machines.reduce((sum, machine) => sum + unitCount(machine), 0);
              return (
                <li key={category.id}>
                  <Link href={`/fleet?category=${category.id}`} className="group block">
                    <span className="tile block p-4 transition-colors duration-200 group-hover:border-border-strong">
                      <MachineArt kind={machines[0].art} scale={machines[0].artScale} className="mx-auto h-36 w-full" />
                    </span>
                    <span className="mt-4 block font-display text-xl font-bold [font-stretch:112%]">
                      {category.name}
                    </span>
                    <span className="mt-1 block text-muted">{category.blurb}</span>
                    <span className="tabular mt-2 block text-sm">
                      {units} units, from {formatMoney(from, true)} a day
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </AnimatedContent>
      </section>

      <section id="how-hire-works" aria-label="How hire works" className="container-page mt-28 scroll-mt-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          <div>
            <SplitText
              tag="h2"
              text="Every machine shows its diary. You pick the gap."
              splitType="words"
              delay={45}
              duration={0.7}
              textAlign="left"
              rootMargin="-60px"
              className="text-title"
            />
            <p className="mt-5 max-w-md text-muted">
              No enquiry form and no call back. The diary you see is the one the hire desk works from.
            </p>
          </div>
          <ol className="grid gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-t border-border pt-6">
                <span aria-hidden="true" className="tabular font-mono text-2xl font-medium text-accent-ink">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-heading">{step.title}</h3>
                  <p className="mt-2 max-w-prose text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="depots" className="container-page mt-28 scroll-mt-8">
        <h2 id="depots" className="text-title">
          Four depots, one diary
        </h2>
        <div className="panel mt-8 overflow-hidden">
          <table className="w-full text-left">
            <caption className="sr-only">Depots, opening hours and units held</caption>
            <thead className="hidden text-sm text-muted sm:table-header-group">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">
                  Depot
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Yard hours
                </th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  Units held
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DEPOTS.map((depot) => (
                <tr key={depot.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-2 sm:table-row sm:px-0 sm:py-0">
                  <th scope="row" className="font-semibold sm:px-5 sm:py-2">
                    <Link href={`/fleet?depot=${depot.id}`} className="link inline-flex min-h-11 min-w-11 items-center">
                      {depot.name}
                    </Link>
                    <span className="block font-normal text-muted sm:inline sm:before:content-[',_']">{depot.area}</span>
                  </th>
                  <td className="order-3 col-span-2 pb-2 text-muted sm:px-5 sm:py-4">{depot.hours}</td>
                  <td className="tabular text-right font-mono sm:px-5 sm:py-4">
                    {FLEET.reduce((sum, machine) => sum + unitCount(machine, depot.id), 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="container-page mt-28">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-accent/30 bg-accent-soft p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 id="cta-title" className="text-title">
              Need it on site tomorrow?
            </h2>
            <p className="mt-2 text-muted">Reserve before 15:00 and it leaves the yard on the first wagon.</p>
          </div>
          <Link href="/fleet" className="btn btn-primary shrink-0">
            Check availability
          </Link>
        </div>
      </section>
    </>
  );
}
