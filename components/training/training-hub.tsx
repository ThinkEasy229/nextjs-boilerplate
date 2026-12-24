"use client"

import { BookOpen, Check, ExternalLink, Link2, PlayCircle, Wrench } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BACKEND_TOOLS,
  HANDBOOK_GENERAL,
  HANDBOOK_SYSTEM,
  TUTORIAL_FLOWS,
  VIDEO_TUTORIAL_URL,
} from "@/lib/training"

export function TrainingHub({ isHrAdmin = false }: { isHrAdmin?: boolean }) {
  return (
    <Tabs defaultValue="overview" className="mt-10">
      <TabsList className="h-auto flex-wrap">
        <TabsTrigger value="overview" className="px-3 py-1.5">
          Overview
        </TabsTrigger>
        <TabsTrigger value="handbook" className="px-3 py-1.5">
          Handbook
        </TabsTrigger>
        <TabsTrigger value="video" className="px-3 py-1.5">
          Video
        </TabsTrigger>
        {/* Site tutorial and Backend tools are HR-only (owner-controlled). */}
        {isHrAdmin && (
          <TabsTrigger value="tutorial" className="px-3 py-1.5">
            Site tutorial
          </TabsTrigger>
        )}
        {isHrAdmin && (
          <TabsTrigger value="tools" className="px-3 py-1.5">
            Backend tools
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="overview" className="pt-8">
        <OverviewTab isHrAdmin={isHrAdmin} />
      </TabsContent>
      <TabsContent value="handbook" className="pt-8">
        <HandbookTab />
      </TabsContent>
      <TabsContent value="video" className="pt-8">
        <VideoTab />
      </TabsContent>
      {isHrAdmin && (
        <TabsContent value="tutorial" className="pt-8">
          <TutorialTab />
        </TabsContent>
      )}
      {isHrAdmin && (
        <TabsContent value="tools" className="pt-8">
          <ToolsTab />
        </TabsContent>
      )}
    </Tabs>
  )
}

function ShareLinkButton() {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      const url = typeof window !== "undefined" ? window.location.href : ""
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success("Training hub link copied — share it with your team")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Could not copy. Copy the URL from your browser bar.")
    }
  }

  return (
    <Button onClick={copyLink} variant="outline" size="sm">
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
      {copied ? "Link copied" : "Copy shareable link"}
    </Button>
  )
}

const EMPLOYEE_CARDS = [
  {
    icon: BookOpen,
    title: "Employee handbook",
    body: "Full company policies plus a system-focused quick guide.",
  },
  {
    icon: PlayCircle,
    title: "Walkthrough video",
    body: "Watch the full platform walkthrough once it's published.",
  },
]

const HR_CARDS = [
  {
    icon: PlayCircle,
    title: "Site tutorial",
    body: "Front-to-back walkthrough of every page and workflow, by role. HR only.",
  },
  {
    icon: Wrench,
    title: "Backend tools",
    body: "Reference for the Design queue, recruiter, HR admin, and support tools. HR only.",
  },
]

function OverviewTab({ isHrAdmin = false }: { isHrAdmin?: boolean }) {
  const cards = isHrAdmin ? [...EMPLOYEE_CARDS, ...HR_CARDS] : EMPLOYEE_CARDS
  return (
    <div className="flex flex-col gap-8">
      {isHrAdmin && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-accent">For HR & team onboarding</p>
              <h2 className="mt-1 text-xl font-semibold text-foreground text-balance">
                Share this hub with employees
              </h2>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                This hub is restricted to signed-in employees. Send the link to staff so they can review the
                employee handbook and walkthrough video. The site tutorial and backend tools are visible to HR only.
              </p>
            </div>
            <ShareLinkButton />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <span className="grid size-10 w-fit place-items-center rounded-lg bg-accent/15 text-accent">
                <card.icon className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="mt-3 text-base">{card.title}</CardTitle>
              <CardDescription className="text-pretty">{card.body}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}

function TutorialTab() {
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-prose text-muted-foreground text-pretty">
        Follow these flows in order for a complete front-to-back understanding of the platform. Each flow lists
        who it is for and the exact steps to complete it.
      </p>
      <div className="flex flex-col gap-5">
        {TUTORIAL_FLOWS.map((flow, i) => (
          <div key={flow.title} className="rounded-xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground tabular-nums">
                {i + 1}
              </span>
              <h3 className="text-lg font-semibold text-foreground">{flow.title}</h3>
              <Badge variant="secondary">{flow.audience}</Badge>
              {flow.path !== "/" && (
                <Link
                  href={flow.path}
                  className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
                >
                  {flow.path} <ExternalLink className="size-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
            <ol className="mt-4 flex flex-col gap-2.5">
              {flow.steps.map((step, si) => (
                <li key={si} className="flex gap-3 text-sm text-muted-foreground text-pretty leading-relaxed">
                  <span className="mt-0.5 shrink-0 font-mono text-xs font-semibold text-accent">
                    {i + 1}.{si + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  )
}

function HandbookTab() {
  return (
    <div className="flex flex-col gap-10">
      <section>
        <h3 className="text-xl font-semibold text-foreground">Employee handbook</h3>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          General company policies. This is a guide, not a contract, and may be updated.
        </p>
        <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {HANDBOOK_GENERAL.map((section) => (
            <details key={section.id} className="group px-6 py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground">
                <span className="text-pretty">{section.title}</span>
                <span
                  className="shrink-0 text-accent transition-transform group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <div className="mt-3 flex flex-col gap-2">
                {section.body.map((p, i) => (
                  <p key={i} className="text-sm text-muted-foreground text-pretty leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-xl font-semibold text-foreground">System & tools quick guide</h3>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          Everything specific to operating this platform.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {HANDBOOK_SYSTEM.map((section) => (
            <div key={section.id} className="rounded-xl border border-border bg-card p-5">
              <h4 className="text-sm font-semibold text-foreground">{section.title}</h4>
              <ul className="mt-3 flex flex-col gap-2">
                {section.body.map((p, i) => (
                  <li key={i} className="text-sm text-muted-foreground text-pretty leading-relaxed">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function ToolsTab() {
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-prose text-muted-foreground text-pretty">
        Internal tools by role. Access depends on your assigned role — HR Admin can grant access.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {BACKEND_TOOLS.map((tool) => (
          <div key={tool.name} className="flex flex-col rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-foreground">{tool.name}</h3>
              <Badge variant="secondary">{tool.audience}</Badge>
            </div>
            <p className="mt-2 flex-1 text-sm text-muted-foreground text-pretty leading-relaxed">
              {tool.description}
            </p>
            {tool.path && (
              <Link
                href={tool.path}
                className="mt-3 inline-flex w-fit items-center gap-1 text-sm font-medium text-accent hover:underline"
              >
                Open {tool.path} <ExternalLink className="size-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function VideoTab() {
  const hasVideo = VIDEO_TUTORIAL_URL.trim().length > 0

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-lg bg-accent/15 text-accent">
              <PlayCircle className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-foreground">Walkthrough video</h3>
              <p className="text-sm text-muted-foreground">
                {hasVideo ? "Watch the full platform walkthrough." : "Video coming soon — check back here."}
              </p>
            </div>
          </div>
          {hasVideo ? (
            <Button render={<Link href={VIDEO_TUTORIAL_URL} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
              <PlayCircle className="size-4" aria-hidden="true" />
              Watch video
            </Button>
          ) : (
            <Badge variant="outline" className="border-accent/40 text-accent">
              Coming soon
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}
