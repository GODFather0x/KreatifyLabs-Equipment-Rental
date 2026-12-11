"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createBooking } from "@/app/actions";
import { saveBooking } from "@/lib/booking";
import { diffDays, formatDay, type ISODay } from "@/lib/dates";
import { getDepot, type DepotId, type Machine } from "@/lib/fleet";
import { formatMoney, quote, TRANSPORT_EACH_WAY } from "@/lib/pricing";
import { UK_POSTCODE } from "@/lib/search";
import { MachineArt } from "./MachineArt";
import { Money } from "./Money";

interface BookingFlowProps {
  machine: Machine;
  depot: DepotId;
  start: ISODay;
  end: ISODay;
}

const STEPS = ["Delivery", "Your details", "Review"] as const;

interface FormState {
  delivery: boolean;
  postcode: string;
  waiver: boolean;
  name: string;
  company: string;
  email: string;
  phone: string;
  reference: string;
  acceptTerms: boolean;
}

type Errors = Partial<Record<keyof FormState | "form", string>>;

function validateStep(step: number, form: FormState): Errors {
  const errors: Errors = {};
  if (step === 1 && form.delivery && !UK_POSTCODE.test(form.postcode.trim())) {
    errors.postcode = "Enter the site postcode, for example LS10 1AB";
  }
  if (step === 2) {
    if (form.name.trim().length < 2) errors.name = "Enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Enter an email address like name@company.co.uk";
    }
    if (!/^[0-9+() ]{7,20}$/.test(form.phone.trim())) errors.phone = "Enter a phone number we can reach the site on";
  }
  if (step === 3 && !form.acceptTerms) errors.acceptTerms = "Confirm the hire terms to continue";
  return errors;
}

export function BookingFlow({ machine, depot, start, end }: BookingFlowProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = Number(searchParams.get("step") ?? "1");
  const [reached, setReached] = useState(1);
  const step = Number.isInteger(requested) && requested >= 1 && requested <= reached ? requested : 1;

  const [form, setForm] = useState<FormState>({
    delivery: true,
    postcode: "",
    waiver: true,
    name: "",
    company: "",
    email: "",
    phone: "",
    reference: "",
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const days = diffDays(start, end) + 1;
  const price = quote(machine, { days, delivery: form.delivery, waiver: form.waiver });
  const depotName = getDepot(depot).name;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const goTo = (next: number) => {
    const query = new URLSearchParams(searchParams);
    query.set("step", String(next));
    router.push(`${pathname}?${query.toString()}`, { scroll: false });
  };

  const focusFirstError = (found: Errors) => {
    const key = Object.keys(found)[0];
    if (key) document.getElementById(`book-${key}`)?.focus();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateStep(step, form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }
    if (step < 3) {
      setReached((current) => Math.max(current, step + 1));
      goTo(step + 1);
      return;
    }
    startTransition(async () => {
      const result = await createBooking({ machine: machine.slug, depot, start, end, ...form });
      if (result.status === "confirmed") {
        saveBooking(result.booking);
        router.push(`/booking/${result.booking.ref}`);
      } else if (result.status === "invalid") {
        setErrors(result.fieldErrors);
      } else {
        setErrors({ form: result.message });
      }
    });
  };

  const fieldProps = (key: keyof FormState) => ({
    id: `book-${key}`,
    "aria-invalid": errors[key] ? (true as const) : undefined,
    "aria-describedby": errors[key] ? `book-${key}-error` : undefined,
  });

  const errorFor = (key: keyof FormState) =>
    errors[key] ? (
      <p id={`book-${key}-error`} role="alert" className="field-error">
        {errors[key]}
      </p>
    ) : null;

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <form onSubmit={submit} noValidate>
        <ol className="flex gap-2" aria-label="Reservation steps">
          {STEPS.map((label, index) => {
            const number = index + 1;
            const state = number === step ? "current" : number < step ? "done" : "todo";
            return (
              <li
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                className={`flex-1 border-t-[3px] pt-2 text-sm ${
                  state === "todo" ? "border-border text-muted" : "border-text font-semibold"
                }`}
              >
                <span className="tabular font-mono">{number}</span> {label}
                {state === "done" ? <span className="sr-only"> (completed)</span> : null}
              </li>
            );
          })}
        </ol>

        <div key={step} className="step-in mt-8">
          {step === 1 ? (
            <fieldset>
              <legend>
                <h2 ref={heading} tabIndex={-1} className="text-heading outline-none">
                  How should it reach site?
                </h2>
              </legend>
              <div className="mt-5 grid gap-3">
                {[
                  {
                    value: true,
                    title: "Deliver to site",
                    detail: `${formatMoney(TRANSPORT_EACH_WAY[machine.transport], true)} each way from ${depotName}, on the first wagon`,
                  },
                  { value: false, title: `Collect from ${depotName}`, detail: "No transport charge. Yard opens 06:30" },
                ].map((option) => (
                  <label
                    key={option.title}
                    className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-md border-[1.5px] p-4 transition-colors duration-150 ${
                      form.delivery === option.value ? "border-text bg-raised" : "border-border-strong hover:border-text"
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      className="mt-1 h-5 w-5 accent-[var(--text)]"
                      checked={form.delivery === option.value}
                      onChange={() => set("delivery", option.value)}
                    />
                    <span>
                      <span className="block font-semibold">{option.title}</span>
                      <span className="block text-muted">{option.detail}</span>
                    </span>
                  </label>
                ))}
              </div>
              {form.delivery ? (
                <div className="mt-5 max-w-xs">
                  <label className="field-label" htmlFor="book-postcode">
                    Site postcode
                  </label>
                  <input
                    {...fieldProps("postcode")}
                    className="field uppercase"
                    autoComplete="postal-code"
                    autoCapitalize="characters"
                    value={form.postcode}
                    onChange={(event) => set("postcode", event.target.value)}
                  />
                  {errorFor("postcode")}
                </div>
              ) : null}
              <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-md border-[1.5px] border-border-strong p-4">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 accent-[var(--text)]"
                  checked={form.waiver}
                  onChange={(event) => set("waiver", event.target.checked)}
                />
                <span>
                  <span className="block font-semibold">Damage waiver, 12% of hire</span>
                  <span className="block text-muted">
                    Limits your liability for accidental damage. Untick if your own plant insurance covers hired-in kit.
                  </span>
                </span>
              </label>
            </fieldset>
          ) : null}

          {step === 2 ? (
            <fieldset>
              <legend>
                <h2 ref={heading} tabIndex={-1} className="text-heading outline-none">
                  Who is hiring?
                </h2>
              </legend>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="book-name">
                    Full name
                  </label>
                  <input
                    {...fieldProps("name")}
                    className="field"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => set("name", event.target.value)}
                  />
                  {errorFor("name")}
                </div>
                <div>
                  <label className="field-label" htmlFor="book-company">
                    Company <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    {...fieldProps("company")}
                    className="field"
                    autoComplete="organization"
                    value={form.company}
                    onChange={(event) => set("company", event.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="book-email">
                    Email
                  </label>
                  <input
                    {...fieldProps("email")}
                    className="field"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={form.email}
                    onChange={(event) => set("email", event.target.value)}
                  />
                  {errorFor("email")}
                </div>
                <div>
                  <label className="field-label" htmlFor="book-phone">
                    Site phone
                  </label>
                  <input
                    {...fieldProps("phone")}
                    className="field"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => set("phone", event.target.value)}
                  />
                  {errorFor("phone")}
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="book-reference">
                    Your order number <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    {...fieldProps("reference")}
                    className="field max-w-xs"
                    autoComplete="off"
                    value={form.reference}
                    onChange={(event) => set("reference", event.target.value)}
                  />
                </div>
              </div>
            </fieldset>
          ) : null}

          {step === 3 ? (
            <div>
              <h2 ref={heading} tabIndex={-1} className="text-heading outline-none">
                Check and confirm
              </h2>
              <dl className="mt-5 divide-y divide-border border-y border-border">
                {[
                  ["Machine", machine.name],
                  ["On hire", formatDay(start, "full")],
                  ["Off hire", formatDay(end, "full")],
                  ["Transport", form.delivery ? `Delivered to ${form.postcode.toUpperCase()}` : `Collected from ${depotName}`],
                  ["Hirer", [form.name, form.company].filter(Boolean).join(", ")],
                  ["Contact", `${form.email}, ${form.phone}`],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-3">
                    <dt className="text-muted">{label}</dt>
                    <dd className="break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              <label className="mt-5 flex cursor-pointer items-start gap-3">
                <input
                  {...fieldProps("acceptTerms")}
                  type="checkbox"
                  className="mt-1 h-5 w-5 accent-[var(--text)]"
                  checked={form.acceptTerms}
                  onChange={(event) => set("acceptTerms", event.target.checked)}
                />
                <span>
                  I am authorised to hire for this site and accept the hire terms. Payment is taken on delivery, not
                  now.
                </span>
              </label>
              {errorFor("acceptTerms")}
            </div>
          ) : null}
        </div>

        {errors.form ? (
          <div role="alert" className="mt-6 rounded-md bg-danger-soft p-4">
            <p className="font-medium text-danger">{errors.form}</p>
            <Link href={`/fleet/${machine.slug}`} className="link mt-1 inline-flex min-h-11 items-center font-medium">
              Back to the diary
            </Link>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary min-w-44" aria-disabled={pending} disabled={pending}>
            {pending ? (
              <>
                <span className="spinner" data-essential-motion aria-hidden="true" />
                Reserving…
              </>
            ) : step === 3 ? (
              "Confirm reservation"
            ) : (
              "Continue"
            )}
          </button>
          {step > 1 ? (
            <button type="button" className="btn btn-quiet" onClick={() => goTo(step - 1)} disabled={pending}>
              Back
            </button>
          ) : (
            <Link
              href={`/fleet/${machine.slug}?start=${start}&end=${end}&depot=${depot}`}
              className="btn btn-quiet"
            >
              Change dates
            </Link>
          )}
        </div>
      </form>

      <aside aria-label="Reservation summary" className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-lg border border-border bg-raised p-5 shadow-raised sm:p-6">
          <div className="flex items-center gap-4">
            <MachineArt kind={machine.art} scale={machine.artScale} className="h-16 w-24 shrink-0 rounded-md bg-surface" />
            <div>
              <p className="font-display text-lg font-bold leading-snug [font-stretch:112%]">{machine.name}</p>
              <p className="text-sm text-muted">
                {formatDay(start)} to {formatDay(end)}, {depotName} depot
              </p>
            </div>
          </div>
          <dl className="mt-5 space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">
                Hire, {days} {days === 1 ? "day" : "days"}
                {price.cappedAtWeek && price.weeks === 0 ? ", charged as one week" : ""}
              </dt>
              <dd className="spec-value">{formatMoney(price.hire)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">{form.delivery ? "Delivery and collection" : "Transport"}</dt>
              <dd className="spec-value">{form.delivery ? formatMoney(price.transport) : "Collected"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">Damage waiver</dt>
              <dd className="spec-value">{form.waiver ? formatMoney(price.waiver) : "Not taken"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">VAT at 20%</dt>
              <dd className="spec-value">{formatMoney(price.vat)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
              <dt className="font-semibold">Total to pay on delivery</dt>
              <dd>
                <Money pence={price.total} className="font-mono text-xl font-medium" />
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
