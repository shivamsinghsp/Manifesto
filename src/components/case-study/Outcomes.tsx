import type { ProjectOutcome } from "@/content/projects"
import { CountUp } from "./CountUp"

/** Outcomes / impact grid. Values come verbatim from the project record. */
export function Outcomes({ items }: { items: ProjectOutcome[] }) {
  return (
    <ul
      className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3"
      data-reveal-stagger
    >
      {items.map((o, i) => (
        <li key={o.label} className="relative border-b border-r border-border p-6 md:p-8">
          <span className="text-mono-label absolute left-4 top-4 text-text-tertiary">
            {String(i + 1).padStart(2, "0")}
          </span>
          <p className="mt-6 font-display text-[clamp(2rem,1.5rem+1.7vw,3rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-text">
            {/^\d+$/.test(o.value) ? <CountUp value={Number(o.value)} /> : o.value}
          </p>
          <p className="text-body-small mt-3 text-text-secondary">{o.label}</p>
        </li>
      ))}
    </ul>
  )
}
