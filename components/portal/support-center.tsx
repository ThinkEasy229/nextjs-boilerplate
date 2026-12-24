"use client"

import { LifeBuoy, MessageSquare, Plus, Send } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { createTicketAction, replyToMyTicketAction } from "@/app/compliance-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { SupportTicket, TicketMessage } from "@/lib/compliance-data"

const STATUS_STYLES: Record<string, string> = {
  open: "bg-accent/15 text-accent",
  in_progress: "bg-blue-500/15 text-blue-400",
  waiting: "bg-amber-500/15 text-amber-500",
  resolved: "bg-emerald-500/15 text-emerald-500",
  closed: "bg-muted text-muted-foreground",
}

function statusLabel(s: string) {
  return s.replace("_", " ")
}

function fmt(dt: string) {
  return new Date(dt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}

export function SupportCenter({
  audience,
  categories,
  tickets,
  messagesByTicket,
}: {
  audience: "driver" | "client"
  categories: string[]
  tickets: SupportTicket[]
  messagesByTicket: Record<string, TicketMessage[]>
}) {
  const [showForm, setShowForm] = useState(tickets.length === 0)
  const [activeId, setActiveId] = useState<string | null>(tickets[0]?.id ?? null)
  const [pending, startTransition] = useTransition()

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    startTransition(async () => {
      const res = await createTicketAction(audience, {
        category: String(fd.get("category") || ""),
        subject: String(fd.get("subject") || ""),
        message: String(fd.get("message") || ""),
      })
      if (!res.ok) {
        toast.error(res.error ?? "Could not create ticket.")
        return
      }
      toast.success(res.message ?? "Ticket created.")
      form.reset()
      setShowForm(false)
    })
  }

  function onReply(ticketId: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const body = String(fd.get("body") || "")
    startTransition(async () => {
      const res = await replyToMyTicketAction(audience, ticketId, body)
      if (!res.ok) {
        toast.error(res.error ?? "Could not send.")
        return
      }
      toast.success("Message sent.")
      form.reset()
    })
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <LifeBuoy className="size-5 text-accent" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-black">Support &amp; issues</h2>
        </div>
        <Button type="button" variant={showForm ? "outline" : "default"} onClick={() => setShowForm((v) => !v)}>
          <Plus data-icon="inline-start" />
          {showForm ? "Cancel" : "New ticket"}
        </Button>
      </div>

      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Have a question or a problem? Open a ticket and our team will help. Keeping issues here gives us a clear record
        so nothing falls through the cracks.
      </p>

      {showForm && (
        <form onSubmit={onCreate} className="mb-8 border border-border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ticket-category">Category *</Label>
              <select
                id="ticket-category"
                name="category"
                required
                defaultValue=""
                className="h-10 w-full border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ticket-subject">Subject *</Label>
              <Input id="ticket-subject" name="subject" placeholder="Short summary" required maxLength={120} />
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-1.5">
            <Label htmlFor="ticket-message">How can we help? *</Label>
            <Textarea id="ticket-message" name="message" rows={4} placeholder="Describe the issue in detail." required />
          </div>
          <Button type="submit" size="lg" className="mt-4 font-bold" disabled={pending}>
            {pending ? "Submitting…" : "Submit ticket"}
          </Button>
        </form>
      )}

      {tickets.length === 0 ? (
        <p className="border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
          You have no support tickets. Open one above whenever you need us.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
          {/* Ticket list */}
          <ul className="flex flex-col gap-2">
            {tickets.map((t) => (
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
                      {statusLabel(t.status)}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-semibold text-foreground">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t.category}</p>
                </button>
              </li>
            ))}
          </ul>

          {/* Active ticket thread */}
          <div>
            {tickets
              .filter((t) => t.id === activeId)
              .map((t) => {
                const msgs = messagesByTicket[t.id] ?? []
                const closed = t.status === "closed"
                return (
                  <div key={t.id} className="border border-border bg-card">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
                      <div>
                        <p className="font-serif text-lg font-black">{t.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.ticket_ref} · {t.category} · opened {fmt(t.created_at)}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 text-[11px] font-bold uppercase capitalize ${STATUS_STYLES[t.status]}`}>
                        {statusLabel(t.status)}
                      </span>
                    </div>

                    <ul className="flex max-h-96 flex-col gap-4 overflow-y-auto p-4">
                      {msgs.map((m) => {
                        const staff = m.author_role === "staff"
                        return (
                          <li key={m.id} className={`flex flex-col ${staff ? "items-start" : "items-end"}`}>
                            <div
                              className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                                staff ? "bg-secondary text-secondary-foreground" : "bg-accent text-accent-foreground"
                              }`}
                            >
                              {m.body}
                            </div>
                            <span className="mt-1 px-1 text-[11px] text-muted-foreground">
                              {staff ? m.author_name || "Think Easy Support" : "You"} · {fmt(m.created_at)}
                            </span>
                          </li>
                        )
                      })}
                    </ul>

                    {closed ? (
                      <p className="border-t border-border p-4 text-center text-xs text-muted-foreground">
                        This ticket is closed. Open a new ticket if you need more help.
                      </p>
                    ) : (
                      <form onSubmit={(e) => onReply(t.id, e)} className="flex items-end gap-2 border-t border-border p-4">
                        <div className="flex-1">
                          <Label htmlFor={`reply-${t.id}`} className="sr-only">
                            Reply
                          </Label>
                          <Textarea id={`reply-${t.id}`} name="body" rows={2} placeholder="Write a reply…" required />
                        </div>
                        <Button type="submit" disabled={pending} aria-label="Send reply">
                          <Send />
                        </Button>
                      </form>
                    )}
                  </div>
                )
              })}
            {!activeId && (
              <p className="grid h-full place-items-center border border-dashed border-border bg-background p-6 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="size-4" /> Select a ticket to view the conversation.
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
