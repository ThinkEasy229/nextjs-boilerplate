"use client"

import { useState } from "react"
import { Check, Link2, Mail, Share2 } from "lucide-react"

import { Button } from "@/components/ui/button"

type ShareJobProps = {
  title: string
  path: string
}

const NETWORKS = [
  { key: "facebook", label: "Facebook", build: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${url}` },
  { key: "linkedin", label: "LinkedIn", build: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
  { key: "x", label: "X", build: (url: string, text: string) => `https://twitter.com/intent/tweet?url=${url}&text=${text}` },
] as const

export function ShareJob({ title, path }: ShareJobProps) {
  const [copied, setCopied] = useState(false)
  const shareText = `We're hiring: ${title} at Think Easy Agency`

  const fullUrl = () => `${window.location.origin}${path}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(fullUrl())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link:", fullUrl())
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: shareText, url: fullUrl() })
      } catch {
        // User dismissed the share sheet.
      }
      return
    }
    copyLink()
  }

  function openNetwork(build: (url: string, text: string) => string) {
    const href = build(encodeURIComponent(fullUrl()), encodeURIComponent(shareText))
    window.open(href, "_blank", "noopener,noreferrer,width=640,height=560")
  }

  function email() {
    const subject = encodeURIComponent(shareText)
    const body = encodeURIComponent(`Thought you'd be a great fit for this role:\n\n${fullUrl()}`)
    window.location.href = `mailto:?subject=${subject}&body=${body}`
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Know someone? Share this role</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={nativeShare}>
          <Share2 data-icon="inline-start" />
          Share
        </Button>
        <Button type="button" variant="outline" onClick={copyLink} aria-live="polite">
          {copied ? <Check data-icon="inline-start" /> : <Link2 data-icon="inline-start" />}
          {copied ? "Link copied" : "Copy link"}
        </Button>
        {NETWORKS.map((network) => (
          <Button key={network.key} type="button" variant="outline" onClick={() => openNetwork(network.build)}>
            {network.label}
          </Button>
        ))}
        <Button type="button" variant="outline" onClick={email}>
          <Mail data-icon="inline-start" />
          Email
        </Button>
      </div>
    </div>
  )
}
