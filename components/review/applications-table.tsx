import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"
import type { DriverApplication } from "@/lib/types"

function formatDate(iso: string | null): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" })
}

export function ApplicationsTable({
  applications,
  recruiterNames,
  showRecruiter = false,
  emptyMessage = "No applications to show.",
}: {
  applications: DriverApplication[]
  recruiterNames?: Record<string, string>
  showRecruiter?: boolean
  emptyMessage?: string
}) {
  if (applications.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
        <p className="text-sm font-medium text-foreground">Nothing here yet</p>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Applicant</th>
            <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Position</th>
            <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Market</th>
            {showRecruiter && (
              <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Recruiter</th>
            )}
            <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">Submitted</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="px-4 py-3 font-medium">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {applications.map((app) => (
            <tr key={app.id} className="transition-colors hover:bg-muted/40">
              <td className="px-4 py-3">
                <div className="font-medium text-foreground">
                  {app.full_name?.trim() ? app.full_name : "Unnamed applicant"}
                </div>
                <div className="text-xs text-muted-foreground">{app.email ?? "—"}</div>
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                {app.position ?? "—"}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                {app.home_market ?? "—"}
              </td>
              {showRecruiter && (
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                  {app.assigned_recruiter_id
                    ? recruiterNames?.[app.assigned_recruiter_id] ?? "Assigned"
                    : "Unassigned"}
                </td>
              )}
              <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                {formatDate(app.submitted_at)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={app.status} />
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/review/${app.id}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-accent"
                >
                  Review <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
