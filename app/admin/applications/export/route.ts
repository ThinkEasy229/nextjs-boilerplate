import { cookies } from "next/headers"
import { roleLabel, stageLabel, ownerLabel } from "@/lib/hiring/config"
import { exportRows, parseFilters } from "@/lib/hiring/admin-data"
import { getStaff } from "@/lib/hiring/staff"

export const dynamic = "force-dynamic"

function csvCell(v: unknown): string {
  if (v == null) return ""
  let s = typeof v === "object" ? JSON.stringify(v) : String(v)
  // Neutralize spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function flatten(obj: Record<string, unknown>, prefix: string, out: Record<string, unknown>) {
  for (const [k, v] of Object.entries(obj ?? {})) {
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v as Record<string, unknown>, `${prefix}${k}.`, out)
    else out[`${prefix}${k}`] = v
  }
}

export async function GET(request: Request) {
  const staff = await getStaff()
  if (!staff) return new Response("Not found", { status: 404 })

  const url = new URL(request.url)
  const sp = Object.fromEntries(url.searchParams)
  const q = (await cookies()).get("hiring_q")?.value
  const filters = parseFilters(sp, q)
  const { apps, events, bookings } = await exportRows(staff, filters)
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")
  const headers = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  }

  if (url.searchParams.get("format") === "json") {
    return new Response(JSON.stringify({ exported_at: new Date().toISOString(), exported_by: staff.email, applications: apps, events, bookings }, null, 2), {
      headers: { ...headers, "Content-Type": "application/json", "Content-Disposition": `attachment; filename="think-easy-applications-${stamp}.json"` },
    })
  }

  const rows = apps.map((a) => {
    const { supplements, availability, source_history, roles, ...rest } = a as Record<string, unknown> & {
      supplements: Record<string, unknown>
      availability: Record<string, unknown>
      source_history: unknown
      roles: string[]
    }
    const out: Record<string, unknown> = {
      ...rest,
      stage_label: stageLabel(String(rest.status)),
      owner_label: ownerLabel((rest.owner_head as string) ?? null),
      roles: (roles ?? []).join("; "),
      role_labels: (roles ?? []).map(roleLabel).join("; "),
      source_history,
    }
    flatten(availability, "availability.", out)
    flatten(supplements, "supplement.", out)
    return out
  })
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))]
  const csv = [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))].join("\r\n")

  return new Response(`\uFEFF${csv}`, {
    headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="think-easy-applications-${stamp}.csv"` },
  })
}
