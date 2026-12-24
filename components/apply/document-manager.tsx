"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import { FileText, Loader2, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { deleteMyDocumentAction, uploadDocumentAction, type ActionState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DOCUMENT_LABELS, DOCUMENT_TYPES, type ApplicationDocument, type DocumentType } from "@/lib/types"

const INITIAL: ActionState = { ok: false, message: "" }

function UploadButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      Upload
    </Button>
  )
}

export function DocumentManager({
  documents,
  editable,
  allowedTypes = DOCUMENT_TYPES,
  defaultType,
  description,
}: {
  documents: ApplicationDocument[]
  editable: boolean
  /** Restrict which document types can be uploaded (e.g. office roles use "other"). */
  allowedTypes?: readonly DocumentType[]
  /** Which type is preselected in the picker. */
  defaultType?: DocumentType
  /** Override the card description for non-driver roles. */
  description?: string
}) {
  const [uploadState, uploadAction] = useActionState(uploadDocumentAction, INITIAL)
  const [deleteState, deleteAction] = useActionState(deleteMyDocumentAction, INITIAL)
  const [docType, setDocType] = useState<DocumentType>(defaultType ?? allowedTypes[0] ?? "vehicle_photo")
  const formRef = useRef<HTMLFormElement>(null)
  const lastUpload = useRef(uploadState)
  const lastDelete = useRef(deleteState)

  useEffect(() => {
    if (uploadState !== lastUpload.current && uploadState.message) {
      toast[uploadState.ok ? "success" : "error"](uploadState.message)
      if (uploadState.ok) formRef.current?.reset()
      lastUpload.current = uploadState
    }
  }, [uploadState])

  useEffect(() => {
    if (deleteState !== lastDelete.current && deleteState.message) {
      toast[deleteState.ok ? "success" : "error"](deleteState.message)
      lastDelete.current = deleteState
    }
  }, [deleteState])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Documents</CardTitle>
        <CardDescription>
          {description ??
            "Upload clear vehicle photos, your driver's license, and proof of active auto insurance."}{" "}
          Files are stored privately and only visible to you and the recruiting team.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {editable && (
          <form ref={formRef} action={uploadAction} className="flex flex-col gap-4 rounded-lg border border-border bg-secondary/40 p-4">
            <input type="hidden" name="doc_type" value={docType} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Document type</Label>
                <Select value={docType} onValueChange={(v) => setDocType(v as DocumentType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allowedTypes.map((t) => (
                      <SelectItem key={t} value={t}>
                        {DOCUMENT_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="file">File (PDF/PNG/JPEG/WEBP, max 10 MB)</Label>
                <input
                  id="file"
                  name="file"
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/webp"
                  required
                  className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-primary file:px-3 file:py-1 file:text-primary-foreground"
                />
              </div>
            </div>
            <div>
              <UploadButton />
            </div>
          </form>
        )}

        {documents.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-10 text-center">
            <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">No documents yet</p>
            <p className="text-sm text-muted-foreground">
              {editable ? "Upload your first document above." : "No documents were attached to this application."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {documents.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{doc.file_name}</p>
                    <p className="text-xs text-muted-foreground">{DOCUMENT_LABELS[doc.doc_type]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    render={<a href={`/api/documents/${doc.id}`} target="_blank" rel="noreferrer" />}
                    nativeButton={false}
                    variant="ghost"
                    size="sm"
                  >
                    View
                  </Button>
                  {editable && (
                    <form action={deleteAction}>
                      <input type="hidden" name="document_id" value={doc.id} />
                      <Button type="submit" variant="ghost" size="icon" aria-label="Remove document">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
