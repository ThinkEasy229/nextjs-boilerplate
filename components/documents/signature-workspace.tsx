"use client"

import { CheckCircle2, FileClock, FileSignature, Loader2, ShieldCheck } from "lucide-react"
import { useRef, useTransition } from "react"
import { toast } from "sonner"

import { createEnvelopeDraftAction, registerDocumentTemplateAction, sendEnvelopeAction, startDocuSignAuthorizationAction, startGoogleDriveAuthorizationAction, syncEnvelopeAction } from "@/app/document-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { DocumentAudience, DocumentTemplate, SignatureEnvelope } from "@/lib/signature-documents"

export function SignatureWorkspace({ envelopes, templates = [], manager, audience }: { envelopes: SignatureEnvelope[]; templates?: DocumentTemplate[]; manager?: boolean; audience?: DocumentAudience }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, startTransition] = useTransition()
  const visibleAudience = audience ?? "driver"

  function createDraft(formData: FormData) {
    startTransition(async () => {
      const result = await createEnvelopeDraftAction(formData)
      if (result.ok) { toast.success(result.message); formRef.current?.reset() }
      else toast.error(result.message)
    })
  }

  function registerTemplate(formData: FormData) {
    startTransition(async () => {
      const result = await registerDocumentTemplateAction(formData)
      result.ok ? toast.success(result.message) : toast.error(result.message)
    })
  }

  function openAuthorization(action: () => Promise<{ ok: false; message: string } | { ok: true; url: string }>) {
    startTransition(async () => {
      const result = await action()
      if (!result.ok) return void toast.error(result.message)
      if (window.self !== window.top) window.open(result.url, "_blank", "noopener,noreferrer")
      else window.location.href = result.url
    })
  }

  function connectDocuSign() {
    openAuthorization(startDocuSignAuthorizationAction)
  }

  function connectGoogleDrive() {
    openAuthorization(startGoogleDriveAuthorizationAction)
  }

  return <div className={manager ? "grid gap-6 lg:grid-cols-[1fr_22rem]" : "flex flex-col gap-4"}>
    <section className="flex flex-col gap-3" aria-labelledby="signature-documents-title">
      <div><h2 id="signature-documents-title" className="font-serif text-2xl font-black">Contracts &amp; signatures</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Legal documents stay private to their assigned recipient. Pricing and internal commercial terms are never shown in the driver workspace.</p></div>
      {envelopes.length === 0 ? <Card><CardContent className="flex flex-col items-center gap-3 py-12 text-center"><FileSignature className="size-8 text-accent" aria-hidden="true" /><div><p className="font-semibold">No documents assigned</p><p className="mt-1 text-sm text-muted-foreground">New agreements and completed copies will appear here.</p></div></CardContent></Card> : envelopes.map((envelope) => <EnvelopeCard key={envelope.id} envelope={envelope} manager={manager} />)}
    </section>
    {manager && <Card className="h-fit"><CardHeader><CardTitle>Signature setup</CardTitle></CardHeader><CardContent className="flex flex-col gap-5"><div className="grid gap-2"><Button type="button" variant="outline" onClick={connectDocuSign} disabled={pending}><ShieldCheck />Connect DocuSign account</Button><Button type="button" variant="outline" onClick={connectGoogleDrive} disabled={pending}><ShieldCheck />Connect Google Drive archive</Button></div><form action={registerTemplate} className="flex flex-col gap-3"><input type="hidden" name="audience" value={visibleAudience} /><p className="text-sm font-semibold">Register DocuSign template</p><Input name="name" required placeholder={visibleAudience === "driver" ? "Driver agreement" : "Client service agreement"} /><Input name="providerTemplateId" required placeholder="DocuSign template ID" /><Input name="description" placeholder="Optional description" /><Button type="submit" variant="secondary" disabled={pending}>Save template</Button></form><form ref={formRef} action={createDraft} className="flex flex-col gap-4"><input type="hidden" name="audience" value={visibleAudience} /><div className="grid gap-1.5"><Label htmlFor={`template-${visibleAudience}`}>Approved template</Label><select id={`template-${visibleAudience}`} name="templateId" required className="h-10 border border-input bg-background px-3 text-sm"><option value="">Select a template</option>{templates.map((template) => <option key={template.id} value={template.id}>{template.name} · v{template.version}</option>)}</select></div><div className="grid gap-1.5"><Label htmlFor={`subject-${visibleAudience}`}>Document title</Label><Input id={`subject-${visibleAudience}`} name="subject" required placeholder={visibleAudience === "driver" ? "Independent Contractor Agreement" : "Campaign Service Agreement"} /></div><div className="grid gap-1.5"><Label htmlFor={`name-${visibleAudience}`}>Recipient name</Label><Input id={`name-${visibleAudience}`} name="recipientName" required /></div><div className="grid gap-1.5"><Label htmlFor={`email-${visibleAudience}`}>Recipient email</Label><Input id={`email-${visibleAudience}`} name="recipientEmail" type="email" required /></div><div className="grid gap-1.5"><Label htmlFor={`message-${visibleAudience}`}>Message</Label><Textarea id={`message-${visibleAudience}`} name="message" rows={3} placeholder="Please review and sign this agreement." /></div><Button type="submit" disabled={pending || templates.length === 0}>{pending ? <Loader2 className="animate-spin" /> : <FileSignature />}Create draft</Button><p className="text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="mr-1 inline size-3.5" />Only counsel-approved DocuSign templates can be assigned. HR remains restricted to driver documents.</p></form></CardContent></Card>}
  </div>
}

function EnvelopeCard({ envelope, manager }: { envelope: SignatureEnvelope; manager?: boolean }) {
  const [pending, startTransition] = useTransition()
  const recipient = envelope.signature_recipients[0]
  const complete = envelope.status === "completed"
  function run(action: (id: string) => Promise<{ ok: boolean; message: string }>) {
    startTransition(async () => {
      const result = await action(envelope.id)
      result.ok ? toast.success(result.message) : toast.error(result.message)
    })
  }
  return <Card><CardContent className="flex flex-wrap items-center gap-4 py-5"><span className="grid size-11 place-items-center bg-secondary text-accent">{complete ? <CheckCircle2 /> : <FileClock />}</span><div className="min-w-0 flex-1"><p className="font-semibold">{envelope.subject}</p><p className="mt-1 text-sm text-muted-foreground">{recipient ? `${recipient.name} · ${recipient.email}` : "Recipient pending"}</p><p className="mt-1 text-xs text-muted-foreground">Created {new Date(envelope.created_at).toLocaleDateString()}</p></div><div className="flex flex-wrap items-center gap-2"><Badge variant="outline" className="capitalize">{envelope.status}</Badge>{manager && envelope.status === "draft" && <Button size="sm" onClick={() => run(sendEnvelopeAction)} disabled={pending}>{pending && <Loader2 className="animate-spin" />}Send</Button>}{manager && envelope.provider_envelope_id && !envelope.archive_url && <Button size="sm" variant="outline" onClick={() => run(syncEnvelopeAction)} disabled={pending}>Sync &amp; archive</Button>}{envelope.archive_url && <Button size="sm" variant="outline" render={<a href={envelope.archive_url} target="_blank" rel="noreferrer" />} nativeButton={false}>Open signed copy</Button>}</div></CardContent></Card>
}
