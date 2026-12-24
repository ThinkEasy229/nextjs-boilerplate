"use client"

import { useState } from "react"

import { sendSequenceEmail } from "@/app/ops/emails/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { type EmailSequence, type EmailStep, renderTemplate } from "@/lib/email-sequences"

type Values = Record<string, string>

export function EmailSequences({ sequences }: { sequences: EmailSequence[] }) {
  // Shared across tabs so common fields (your name, first name) persist.
  const [values, setValues] = useState<Values>({})

  const setValue = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }))

  return (
    <Tabs defaultValue={sequences[0]?.id} className="w-full">
      <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-muted/60 p-1">
        {sequences.map((seq) => (
          <TabsTrigger key={seq.id} value={seq.id} className="text-xs sm:text-sm">
            {seq.name}
          </TabsTrigger>
        ))}
      </TabsList>

      {sequences.map((seq) => (
        <TabsContent key={seq.id} value={seq.id} className="mt-6">
          <SequencePanel sequence={seq} values={values} setValue={setValue} />
        </TabsContent>
      ))}
    </Tabs>
  )
}

function SequencePanel({
  sequence,
  values,
  setValue,
}: {
  sequence: EmailSequence
  values: Values
  setValue: (key: string, value: string) => void
}) {
  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <h2 className="font-serif text-2xl font-black">{sequence.name}</h2>
          <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider">
            {sequence.audience}
          </Badge>
        </div>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{sequence.description}</p>
      </div>

      <div className="mb-8 rounded-lg border border-border bg-muted/30 p-4">
        <p className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-accent">
          Fill in once — applies to every email below
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sequence.variables.map((v) => (
            <div key={v.key} className="grid gap-1.5">
              <Label htmlFor={`${sequence.id}-${v.key}`} className="text-xs">
                {v.label}
              </Label>
              <Input
                id={`${sequence.id}-${v.key}`}
                value={values[v.key] ?? ""}
                onChange={(e) => setValue(v.key, e.target.value)}
                placeholder={v.placeholder}
              />
            </div>
          ))}
        </div>
      </div>

      <ol className="space-y-4">
        {sequence.steps.map((step, index) => (
          <StepCard key={step.id} sequence={sequence} step={step} index={index} values={values} />
        ))}
      </ol>
    </div>
  )
}

function StepCard({
  sequence,
  step,
  index,
  values,
}: {
  sequence: EmailSequence
  step: EmailStep
  index: number
  values: Values
}) {
  const [copied, setCopied] = useState(false)
  const [recipient, setRecipient] = useState("")
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null)

  const subject = renderTemplate(step.subject, values, sequence.variables)
  const body = renderTemplate(step.body, values, sequence.variables)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setStatus({ ok: false, message: "Couldn't access the clipboard. Select the text and copy manually." })
    }
  }

  const handleSend = async () => {
    setSending(true)
    setStatus(null)
    try {
      const result = await sendSequenceEmail({ to: recipient, subject, body })
      setStatus(result)
      if (result.ok) setRecipient("")
    } catch {
      setStatus({ ok: false, message: "Something went wrong sending. Try again." })
    } finally {
      setSending(false)
    }
  }

  return (
    <li className="rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 font-mono text-xs font-bold text-accent">
            {index + 1}
          </span>
          <div>
            <p className="font-semibold leading-tight">{step.label}</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{step.timing}</p>
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy email"}
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Subject</p>
          <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-medium">{subject}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Body</p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-muted/40 px-3 py-2 font-sans text-sm leading-relaxed text-foreground">
            {body}
          </pre>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
        <div className="grid w-full max-w-xs gap-1.5">
          <Label htmlFor={`${sequence.id}-${step.id}-to`} className="text-xs">
            Send directly to
          </Label>
          <Input
            id={`${sequence.id}-${step.id}-to`}
            type="email"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="recipient@email.com"
          />
        </div>
        <Button type="button" size="sm" onClick={handleSend} disabled={sending || !recipient.trim()}>
          {sending ? "Sending…" : "Send now"}
        </Button>
        {status ? (
          <p className={`text-sm ${status.ok ? "text-accent" : "text-destructive"}`} role="status">
            {status.message}
          </p>
        ) : null}
      </div>
    </li>
  )
}
