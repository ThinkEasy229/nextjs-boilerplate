"use client"

import { Download, FileText, Loader2, Trash2, Upload } from "lucide-react"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteDocumentAction, getDocumentUrlAction, uploadDocumentAction } from "@/app/hr-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SignatureWorkspace } from "@/components/documents/signature-workspace"
import { DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_LABELS, type CompanyDocument } from "@/lib/hr-shared"
import type { DocumentTemplate, SignatureEnvelope } from "@/lib/signature-documents"

function formatSize(bytes: number | null) {
  if (!bytes) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentsPanel({ documents, signatures, templates }: { documents: CompanyDocument[]; signatures: SignatureEnvelope[]; templates: DocumentTemplate[] }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [isUploading, startUpload] = useTransition()

  function onSubmit(formData: FormData) {
    startUpload(async () => {
      const res = await uploadDocumentAction(formData)
      if (res.ok) {
        toast.success(res.message)
        formRef.current?.reset()
      } else {
        toast.error(res.message)
      }
    })
  }

  return (
    <div className="flex flex-col gap-10">
      <SignatureWorkspace manager audience="driver" envelopes={signatures} templates={templates} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      {/* Document list */}
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">Company documents &amp; policies</h2>
        {documents.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
            <FileText className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium text-foreground">No documents yet</p>
            <p className="max-w-sm text-sm text-muted-foreground text-pretty">
              Upload handbooks, policies, and forms so the team always has the latest version.
            </p>
          </div>
        ) : (
          documents.map((doc) => <DocumentRow key={doc.id} doc={doc} />)
        )}
      </div>

      {/* Upload form */}
      <Card className="h-fit lg:sticky lg:top-6">
        <CardContent className="py-5">
          <h3 className="text-sm font-semibold text-foreground">Upload a document</h3>
          <form ref={formRef} action={onSubmit} className="mt-4 flex flex-col gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="doc-title">Title</Label>
              <Input id="doc-title" name="title" placeholder="Employee Handbook 2026" required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="doc-category">Category</Label>
              <select
                id="doc-category"
                name="category"
                defaultValue="policy"
                className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {DOCUMENT_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="doc-desc">Description (optional)</Label>
              <Textarea id="doc-desc" name="description" rows={2} placeholder="Short summary…" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="doc-file">File</Label>
              <Input id="doc-file" name="file" type="file" required className="cursor-pointer" />
              <p className="text-xs text-muted-foreground">PDF, Word, images, etc. Max 25 MB.</p>
            </div>
            <Button type="submit" disabled={isUploading}>
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="size-4" aria-hidden="true" />
              )}
              Upload
            </Button>
          </form>
        </CardContent>
      </Card>
      </div>
    </div>
  )
}

function DocumentRow({ doc }: { doc: CompanyDocument }) {
  const [isDownloading, startDownload] = useTransition()
  const [isDeleting, startDelete] = useTransition()

  function download() {
    startDownload(async () => {
      const { url } = await getDocumentUrlAction(doc.file_path)
      if (url) window.open(url, "_blank", "noopener,noreferrer")
      else toast.error("Could not generate a download link.")
    })
  }

  function remove() {
    if (!confirm(`Delete "${doc.title}"? This cannot be undone.`)) return
    startDelete(async () => {
      const res = await deleteDocumentAction(doc.id)
      if (res.ok) toast.success(res.message)
      else toast.error(res.message)
    })
  }

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-4 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
          <FileText className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-foreground">{doc.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {DOCUMENT_CATEGORY_LABELS[doc.category as keyof typeof DOCUMENT_CATEGORY_LABELS] ?? doc.category}
            {" · "}
            {doc.file_name}
            {doc.size_bytes ? ` · ${formatSize(doc.size_bytes)}` : ""}
          </p>
          {doc.description && <p className="mt-1 text-sm text-muted-foreground text-pretty">{doc.description}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={download} disabled={isDownloading}>
            {isDownloading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-4" aria-hidden="true" />
            )}
            Download
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={remove}
            disabled={isDeleting}
            aria-label={`Delete ${doc.title}`}
            className="text-muted-foreground hover:text-destructive"
          >
            {isDeleting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
