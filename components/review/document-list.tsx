import { FileText } from "lucide-react"

import { DOCUMENT_LABELS, type ApplicationDocument } from "@/lib/types"

function formatBytes(bytes: number | null) {
  if (!bytes) return "—"
  const units = ["B", "KB", "MB"]
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toFixed(value < 10 && unit > 0 ? 1 : 0)} ${units[unit]}`
}

export function DocumentList({ documents }: { documents: ApplicationDocument[] }) {
  if (documents.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        No documents were attached to this application.
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
      {documents.map((doc) => (
        <li key={doc.id} className="flex items-center gap-3 p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
            <FileText className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{doc.file_name}</p>
            <p className="text-xs text-muted-foreground">
              {DOCUMENT_LABELS[doc.doc_type] ?? doc.doc_type} · {formatBytes(doc.size_bytes)}
            </p>
          </div>
          <a
            href={`/api/documents/${doc.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            View
          </a>
        </li>
      ))}
    </ul>
  )
}
