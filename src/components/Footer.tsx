import Link from "next/link";
import { CATEGORIES, DEPOTS } from "@/lib/fleet";
import { Wordmark } from "./Wordmark";

export function Footer() {
  return (
    <footer className="on-board mt-28 border-t border-border bg-board text-board-text">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark tone="light" />
          <p className="mt-4 max-w-sm text-board-muted">
            Plant hire with a diary you can read. Check what is free, see the price, reserve it.
          </p>
        </div>
        <nav aria-label="Fleet">
          <h2 className="text-base font-semibold [font-stretch:100%]">Fleet</h2>
          <ul className="mt-3 space-y-1">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/fleet?category=${category.id}`}
                  className="flex min-h-11 items-center text-board-muted transition-colors duration-150 hover:text-board-text"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-base font-semibold [font-stretch:100%]">Depots</h2>
          <ul className="mt-3 space-y-3 text-board-muted">
            {DEPOTS.map((depot) => (
              <li key={depot.id}>
                {depot.name}, {depot.area}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-board-line">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-board-muted md:flex-row md:items-center md:justify-between">
          <p>Ferrow is a fictional hire company. Machines, prices, depots and phone numbers are illustrative.</p>
          <p>
            <a
              href="https://www.kreatifylabs.com"
              className="link inline-flex min-h-11 items-center text-board-text hover:text-accent"
              rel="noopener"
            >
              Designed and built by KreatifyLabs
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
