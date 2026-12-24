"use client"

import { Send } from "lucide-react"
import { useMemo, useState, useTransition } from "react"
import { toast } from "sonner"

import { staffReplyToTicketAction, updateTicketStatusAction } from "@/app/compliance-actions"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { SupportTicket, TicketMessage, TicketStatus } from "@/lib/compliance-data"

const STATUS_STYLES: Record<string, string> = {
  open: "bg-accent/15 text-accent",
  in_progress: "bg-blue-500/15 text-blue-400",
  waiting: "bg-amber-500/15 text-amber-500",
  resolved: "bg-emerald-500/15 text-emerald-500",
  closed: "bg-muted text-muted-foreground",
}

const STATUSES: TicketStatus[] = ["open", "in_progress", "waiting", "resolved", "closed"]

function fmt(dt: string) {
  return new Date(dt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}

export function SupportConsole({
  tickets,
  messagesByTicket,
}: {
  tickets: SupportTicket[]
  messagesByTicket: Record<string, TicketMessage[]>
}) {
  const [filter, setFilter] = useState<TicketStatus | "all">("all")
  const [activeId, setActiveId] = useState<string | null>(tickets[0]?.id ?? null)
  const [pending, startTransition] = useTransition()

  const visible = useMemo(
    () => (filter === "all" ? tickets : tickets.filter((t) => t.status === filter)),
    [tickets, filter],
  )

  const openCount = tickets.filter((t) => t.status === "open").length

  function onReply(ticketId: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const body = String(fd.get("body") || "")
    const newStatus = (String(fd.get("status") || "") || undefined) as TicketStatus | undefined
    startTransition(async () => {
      const res = await staffReplyToTicketAction(ticketId, body, newStatus)
      if (!res.ok) {
        toast.error(res.error ?? "Could not send.")
        return
      }
      toast.success("Reply sent.")
      form.reset()
    })
  }

  function onStatus(ticketId: string, status: TicketStatus) {
    startTransition(async () => {
      const res = await updateTicketStatusAction(ticketId, status)
      if (!res.ok) {
        toast.error(res.error ?? "Could not update.")
        return
      }
      toast.success(`Marked ${status.replace("_", " ")}.`)
    })
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 text-sm font-semibold ${filter === "all" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
        >
          All ({tickets.length})
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-sm font-semibold capitalize ${filter === s ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
        {openCount > 0 && (
          <span className="ml-auto font-mono text-xs text-muted-foreground">{openCount} open needing a reply</span>
        )}
      </div>

      {tickets.length === 0 ? (
        <p className="border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
          No support tickets have been submitted yet.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_1fr]">
          <ul className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto">
            {visible.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className={`w-full border p-4 text-left transition-colors ${
                    activeId === t.id ? "border-accent bg-accent/5" : "border-border bg-card hover:border-accent/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{t.ticket_ref}</span>
                    <span className={`px-2 py-0.5 text-[11px] font-bold uppercase capitalize ${STATUS_STYLES[t.status]}`}>
                      {t.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-semibold text-foreground">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <span className="capitalize">{t.reporter_role}</span> · {t.reporter_name || t.reporter_email || "Unknown"} · {t.category}
                  </p>
                </button>
              </li>
            ))}
          </ul>

          <div>
            {visible
              .filter((t) => t.id === activeId)
              .map((t) => {
                const msgs = messagesByTicket[t.id] ?? []
                return (
                  <div key={t.id} className="border border-border bg-card">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
                      <div>
                        <p className="font-serif text-lg font-black">{t.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.ticket_ref} · {t.category} · from {t.reporter_name || t.reporter_email || "Unknown"} (
                          <span className="capitalize">{t.reporter_role}</span>) · opened {fmt(t.created_at)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {STATUSES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            disabled={pending || t.status === s}
                            onClick={() => onStatus(t.id, s)}
                            className={`px-2 py-1 text-[11px] font-bold uppercase capitalize disabled:opacity-100 ${
                              t.status === s ? STATUS_STYLES[s] : "bg-secondary text-secondary-foreground hover:bg-accent/20"
                            }`}
                          >
                            {s.replace("_", " ")}
                          </button>
                        ))}
                      </div>
                    </div>

                    <ul className="flex max-h-96 flex-col gap-4 overflow-y-auto p-4">
                      {msgs.map((m) => {
                        const staff = m.author_role === "staff"
                        return (
                          <li key={m.id} className={`flex flex-col ${staff ? "items-end" : "items-start"}`}>
                            <div
                              className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                                staff ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"
                              }`}
                            >
                              {m.body}
                            </div>
                            <span className="mt-1 px-1 text-[11px] text-muted-foreground">
                              {staff ? m.author_name || "Support" : m.author_name || "Reporter"} · {fmt(m.created_at)}
                            </span>
                          </li>
                        )
                      })}
                    </ul>

                    <form onSubmit={(e) => onReply(t.id, e)} className="border-t border-border p-4">
                      <Label htmlFor={`staff-reply-${t.id}`} className="sr-only">
                        Reply to reporter
                      </Label>
                      <Textarea id={`staff-reply-${t.id}`} name="body" rows={3} placeholder="Write a reply to the reporter…" required />
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`staff-status-${t.id}`} className="text-xs text-muted-foreground">
                            Set status
                          </Label>
                          <select
                            id={`staff-status-${t.id}`}
                            name="status"
                            defaultValue=""
                            className="h-9 border border-input bg-background px-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                          >
                            <option value="">No change</option>
                            {STATUSES.map((s) => (
                              <option key={s} value={s} className="capitalize">
                                {s.replace("_", " ")}
                              </option>
                            ))}
                          </select>
                        </div>
                        <Button type="submit" disabled={pending} className="ml-auto font-bold">
                          <Send data-icon="inline-start" />
                          {pending ? "Sending…" : "Send reply"}
                        </Button>
                      </div>
                    </form>
                  </div>
                )
              })}
          </div>
        </div>
      )}
    </div>
  )
}
