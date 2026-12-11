/** Ferrow wordmark: set in the display face with a tread block standing in for the fleet colour. */
export function Wordmark({ tone = "ink" }: { tone?: "ink" | "light" }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true">
        <rect x="0" y="0" width="26" height="5" rx="1.5" fill="var(--accent)" />
        <rect x="0" y="7.5" width="17" height="5" rx="1.5" fill="var(--accent)" />
        <rect x="0" y="15" width="8" height="5" rx="1.5" fill="var(--accent)" />
      </svg>
      <span
        className={`font-display text-[1.375rem] font-extrabold leading-none tracking-tight [font-stretch:118%] ${tone === "light" ? "text-board-text" : "text-text"}`}
      >
        Ferrow
      </span>
    </span>
  );
}
