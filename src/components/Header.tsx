import Link from "next/link";
import { Wordmark } from "./Wordmark";

const NAV = [
  { href: "/fleet", label: "Fleet" },
  { href: "/#how-hire-works", label: "How hire works" },
  { href: "/#depots", label: "Depots" },
];

export function Header() {
  return (
    <header className="border-b border-border bg-bg">
      <div className="container-page flex min-h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Ferrow Plant Hire, home" className="-ml-2 flex min-h-11 items-center px-2">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {NAV.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${index === 0 ? "flex" : "hidden md:flex"} min-h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium transition-colors duration-150 hover:text-accent-ink`}
            >
              {item.label}
            </Link>
          ))}
          <a
            href="tel:+441134960123"
            className="flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium transition-colors duration-150 hover:text-accent-ink"
          >
            <span className="hidden sm:inline">Hire desk&nbsp;</span>
            <span className="tabular whitespace-nowrap">0113 496 0123</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
