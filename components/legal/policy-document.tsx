import type { Policy } from "@/lib/policies"

/** Renders a single policy's full text. Shared by public pages and portal modals. */
export function PolicyDocument({ policy, compact = false }: { policy: Policy; compact?: boolean }) {
  return (
    <article className={compact ? "text-sm" : ""}>
      {!compact && (
        <header className="mb-8 border-b border-border pb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Legal</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">{policy.title}</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{policy.summary}</p>
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            Version {policy.version} · Last updated {policy.updated}
          </p>
        </header>
      )}

      <div className="flex flex-col gap-7">
        {policy.sections.map((section) => (
          <section key={section.heading}>
            <h2 className={`font-serif font-black ${compact ? "text-base" : "text-xl"}`}>{section.heading}</h2>
            {section.body.map((para, i) => (
              <p key={i} className="mt-2 leading-relaxed text-muted-foreground">
                {para}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 leading-relaxed text-muted-foreground marker:text-accent">
                {section.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {!compact && (
        <p className="mt-10 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
          This document is provided for general information and is not legal advice. It should be reviewed by a licensed
          attorney before being relied upon.
        </p>
      )}
    </article>
  )
}
