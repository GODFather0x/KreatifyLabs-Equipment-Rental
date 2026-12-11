"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { loadBookings, toICS, type Booking } from "@/lib/booking";
import { formatDay } from "@/lib/dates";
import { getDepot } from "@/lib/fleet";
import { formatMoney } from "@/lib/pricing";

gsap.registerPlugin(useGSAP);

const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
};

let cache: { raw: string | null; list: Booking[] } = { raw: null, list: [] };

function readBookings(): Booking[] {
  const raw = window.localStorage.getItem("ferrow.bookings");
  if (raw !== cache.raw) cache = { raw, list: loadBookings() };
  return cache.list;
}

const NONE: Booking[] = [];

export function Confirmation({ reference }: { reference: string }) {
  const bookings = useSyncExternalStore<Booking[] | null>(
    subscribe,
    readBookings,
    () => null,
  );
  const tick = useRef<SVGSVGElement>(null);
  const booking = (bookings ?? NONE).find((item) => item.ref === reference);

  useGSAP(
    () => {
      if (!booking || !tick.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const path = tick.current.querySelector("path");
      const ring = tick.current.querySelector("circle");
      if (!path || !ring) return;
      const length = path.getTotalLength();
      gsap
        .timeline()
        .from(ring, { scale: 0.9, opacity: 0, transformOrigin: "50% 50%", duration: 0.35, ease: "power3.out" })
        .fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" },
          "-=0.1",
        );
    },
    { dependencies: [booking?.ref] },
  );

  if (bookings === null) {
    return <div className="skeleton mt-8 h-96" role="status" aria-label="Loading your reservation" />;
  }

  if (!booking) {
    return (
      <div className="mt-8 max-w-xl">
        <h1 className="text-title">We cannot show that reservation here</h1>
        <p className="mt-3 text-muted">
          Reservation details are kept on the device that made them. Open the confirmation email on that device, or
          call the hire desk with reference <span className="font-mono">{reference}</span>.
        </p>
        <Link href="/fleet" className="btn btn-quiet mt-6">
          Back to the fleet
        </Link>
      </div>
    );
  }

  const downloadCalendar = () => {
    const url = URL.createObjectURL(new Blob([toICS(booking)], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${booking.ref}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const depot = getDepot(booking.depot);

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <div>
        <svg ref={tick} width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="28" fill="var(--ok)" />
          <path d="M17 29 25 37 40 20" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="mt-5 text-title">Reserved. Unit {booking.unit} is yours.</h1>
        <p className="mt-3 max-w-prose text-lg text-muted">
          {booking.machineName}, {formatDay(booking.start, "full")} to {formatDay(booking.end, "full")}.
        </p>
        <p className="mt-6">
          Reference <span className="tabular rounded-sm bg-surface px-2 py-1 font-mono text-lg font-medium">{booking.ref}</span>
        </p>

        <h2 className="mt-10 text-heading">What happens next</h2>
        <ol className="mt-4 grid gap-4">
          {[
            `The ${depot.name} hire desk checks the order and calls ${booking.phone} if anything needs confirming.`,
            booking.delivery
              ? `The machine leaves ${depot.name} on the first wagon on ${formatDay(booking.start, "long")} for ${booking.postcode}.`
              : `Collect from ${depot.name}, ${depot.area}, from 06:30 on ${formatDay(booking.start, "long")}. Bring photo ID.`,
            "Payment is taken on handover. Off-hire it online or by phone and we collect the next working day.",
          ].map((text, index) => (
            <li key={text} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3">
              <span aria-hidden="true" className="tabular font-mono font-medium text-accent-ink">
                {index + 1}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={downloadCalendar}>
            Add to calendar
          </button>
          <Link href="/fleet" className="btn btn-quiet">
            Hire another machine
          </Link>
        </div>
      </div>

      <aside aria-label="Reservation total" className="rounded-lg border border-border bg-raised p-5 shadow-raised sm:p-6 lg:self-start">
        <dl className="space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">
              Hire, {booking.quote.days} {booking.quote.days === 1 ? "day" : "days"}
            </dt>
            <dd className="spec-value">{formatMoney(booking.quote.hire)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Transport</dt>
            <dd className="spec-value">{booking.delivery ? formatMoney(booking.quote.transport) : "Collected"}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Damage waiver</dt>
            <dd className="spec-value">{booking.quote.waiver ? formatMoney(booking.quote.waiver) : "Not taken"}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">VAT at 20%</dt>
            <dd className="spec-value">{formatMoney(booking.quote.vat)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
            <dt className="font-semibold">Total to pay on delivery</dt>
            <dd className="tabular font-mono text-xl font-medium">{formatMoney(booking.quote.total)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-muted">
          Hirer: {[booking.name, booking.company].filter(Boolean).join(", ")}
          {booking.reference ? `. Order number ${booking.reference}` : ""}
        </p>
      </aside>
    </div>
  );
}
