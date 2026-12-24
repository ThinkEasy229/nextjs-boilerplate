"use client"

import { Check, Copy } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import type { SocialPost } from "@/lib/marketing-content"

const AUDIENCE_LABEL: Record<SocialPost["audience"], string> = {
  Clients: "Clients",
  Ambassadors: "Ambassadors",
  Hiring: "Hiring",
  Brand: "Brand building",
}

export function PostCard({ post }: { post: SocialPost }) {
  const [copied, setCopied] = useState(false)

  const fullText = `${post.body}\n\n${post.hashtags.join(" ")}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(fullText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
            {AUDIENCE_LABEL[post.audience]}
          </span>
          <h3 className="mt-2 text-base font-semibold text-foreground text-balance">{post.title}</h3>
        </div>
        <Button size="sm" variant="outline" onClick={copy} className="shrink-0">
          {copied ? (
            <>
              <Check className="size-4" aria-hidden="true" /> Copied
            </>
          ) : (
            <>
              <Copy className="size-4" aria-hidden="true" /> Copy
            </>
          )}
        </Button>
      </div>

      {post.suggestedImage && (
        <div className="relative mt-4 aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
          <Image
            src={post.suggestedImage || "/placeholder.svg"}
            alt={`Suggested image for ${post.title}`}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{post.body}</p>

      <p className="mt-4 text-sm font-medium text-accent">{post.hashtags.join(" ")}</p>
    </div>
  )
}
