import NextLink from "next/link"
import { NAV_LINKS, site } from "@/content/site"
import { EmailLink } from "@/components/ui/EmailLink"
import { IntroPosterButton } from "@/components/ui/IntroPosterButton"
import { FooterSandbox } from "@/components/footer/FooterSandbox"
import { VisitorStatsCompact } from "@/components/analytics/VisitorStatsCompact"
import { skillGroups } from "@/content/skills"

const stack = skillGroups.flatMap((g) => g.items)

const linkClass =
  "inline-flex min-h-[32px] items-center text-body-small text-text-secondary transition-colors duration-200 hover:text-accent-text"

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-footer pb-8">
      <section aria-labelledby="sandbox-h" className="container-x relative z-10 pb-4 pt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-mono-label mb-2 text-text-tertiary">Play</p>
            <h2 id="sandbox-h" className="text-headline text-text">
              Throw the stack around
            </h2>
          </div>
          <p className="text-body-small max-w-sm text-text-secondary">
            Grab a chip and throw it. Every one is a tool from a real project or my resume.
          </p>
        </div>
        <FooterSandbox chips={stack} />
      </section>
      <div className="h-12" />
      <div
        aria-hidden="true"
        className="bg-blueprint pointer-events-none absolute inset-0 opacity-10"
      />
      <div className="grid-container relative z-10 gap-y-12">
        <div className="col-span-full md:col-span-4 lg:col-span-3">
          <h2 className="text-mono-label mb-5 border-b border-border-muted pb-2 text-text-tertiary">
            01. Navigation
          </h2>
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <NextLink href={l.href} className={linkClass}>
                  {l.label === "Work" ? "Selected Work" : l.label}
                </NextLink>
              </li>
            ))}
            <li>
              <NextLink href="/playground" className={linkClass}>
                Engineering Playground
              </NextLink>
            </li>
          </ul>
        </div>

        <div className="col-span-full md:col-span-4 lg:col-span-3">
          <h2 className="text-mono-label mb-5 border-b border-border-muted pb-2 text-text-tertiary">
            02. Contact
          </h2>
          <ul className="flex flex-col gap-1">
            <li>
              <EmailLink className={linkClass}>Email</EmailLink>
            </li>
            <li>
              <a
                href={site.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a
                href={site.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-full md:col-span-4 lg:col-span-3">
          <h2 className="text-mono-label mb-5 border-b border-border-muted pb-2 text-text-tertiary">
            03. Resources
          </h2>
          <ul className="flex flex-col gap-1">
            <li>
              <a href={site.resumePath} className={linkClass}>
                Resume (PDF)
              </a>
            </li>
            <li>
              <IntroPosterButton className={linkClass} />
            </li>
          </ul>
        </div>

        <div className="col-span-full md:col-span-12 lg:col-span-3">
          <h2 className="text-mono-label mb-5 border-b border-border-muted pb-2 text-text-tertiary">
            04. Metadata
          </h2>
          <p className="text-body-small text-text-secondary">
            Built with Next.js, React Three Fiber, GSAP & Tailwind CSS. Designed with systems
            thinking.
          </p>
          <VisitorStatsCompact />
        </div>

        <div className="col-span-full mt-8 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 md:flex-row">
          <p className="text-mono-label text-text-tertiary">
            © {new Date().getFullYear()} {site.name}
          </p>
          <a
            href="#main"
            className="text-mono-label inline-flex min-h-[44px] items-center text-text-tertiary transition-colors hover:text-accent-text"
          >
            Back to top ↑
          </a>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="footer-name pointer-events-none relative z-0 mt-10 select-none whitespace-nowrap text-center font-display leading-none"
      >
        {site.name}
      </p>
    </footer>
  )
}
