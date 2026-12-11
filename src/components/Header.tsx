import { Call02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Wordmark } from "./Wordmark";

const NAV = [
  { href: "/fleet", label: "Fleet" },
  { href: "/#how-hire-works", label: "How hire works" },
  { href: "/#depots", label: "Depots" },
];

export function Header() {
  return (
    <header className="relative z-10 border-b border-border/60">
      <div className="container-page flex min-h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Ferrow Plant Hire, home" className="-ml-2 flex min-h-11 items-center px-2">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {NAV.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${index === 0 ? "flex" : "hidden md:flex"} min-h-11 items-center rounded-md px-3 label-caps text-muted transition-colors duration-150 hover:text-text`}
            >
              {item.label}
            </Link>
          ))}
          <a
            href="tel:+441134960123"
            className="ml-1 flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-4 text-sm font-medium transition-colors duration-150 hover:border-text"
          >
            <HugeiconsIcon icon={Call02Icon} size={16} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">Hire desk </span>
            <span className="tabular whitespace-nowrap">0113 496 0123</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
