import { BUSINESS } from "@/lib/business"
import { cn } from "@/lib/utils"

const PLATFORMS = [
  { key: "instagram", label: "Instagram", icon: "instagram" },
  { key: "facebook", label: "Facebook", icon: "facebook" },
  { key: "tiktok", label: "TikTok", icon: "tiktok" },
  { key: "youtube", label: "YouTube", icon: "youtube" },
  { key: "linkedin", label: "LinkedIn", icon: "linkedin" },
] as const

type SocialKey = (typeof PLATFORMS)[number]["key"]

export function SocialLinks({ className, showLabels = false }: { className?: string; showLabels?: boolean }) {
  const social = BUSINESS.social as Partial<Record<SocialKey, string>>
  const active = PLATFORMS.filter((p) => social[p.key])
  if (active.length === 0) return null

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)} aria-label={`${BUSINESS.name} on social media`}>
      {active.map((p) => (
        <li key={p.key}>
          <a
            href={social[p.key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${BUSINESS.name} on ${p.label} (opens in a new tab)`}
            className="flex h-10 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- brand marks served from theSVG CDN */}
            <img
              src={`https://thesvg.org/icons/${p.icon}/default.svg`}
              alt=""
              width={18}
              height={18}
              loading="lazy"
              className="size-[18px]"
            />
            {showLabels && <span>{p.label}</span>}
          </a>
        </li>
      ))}
    </ul>
  )
}
