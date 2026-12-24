import { notFound } from "next/navigation"
import { ActionForm, Field, SubmitButton, adminInput } from "@/components/hiring/admin/action-form"
import { LANES, OWNER_HEADS } from "@/lib/hiring/config"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { STAFF_ROLE_LABELS, can, requireStaff, type StaffRole } from "@/lib/hiring/staff"
import { deactivateStaffAction, upsertStaffAction } from "../actions"

export default async function StaffAccessPage() {
  const staff = await requireStaff()
  if (!can.manageStaff(staff)) notFound()
  const { data } = await getSupabaseAdmin()
    .from("hiring_staff_users")
    .select("email, display_name, role, lane, owner_head, notify_mode, active")
    .order("active", { ascending: false })
    .order("display_name")
  const people = (data ?? []) as { email: string; display_name: string; role: StaffRole; lane: keyof typeof LANES | null; owner_head: string | null; notify_mode: string; active: boolean }[]

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Staff access</h1>
        <p className="text-sm text-muted-foreground">
          Staff sign in with their Clerk account. Access is granted only to the email listed here. Personnel files (ID, eligibility, insurance proof) stay in Drive — never in this system.
        </p>
      </header>

      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {people.map((p) => (
          <li key={p.email} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-0.5">
              <p className={`font-semibold ${p.active ? "text-foreground" : "text-muted-foreground line-through"}`}>{p.display_name}</p>
              <p className="text-sm text-muted-foreground">
                {p.email} · {STAFF_ROLE_LABELS[p.role]}
                {p.lane ? ` · ${LANES[p.lane].label}` : ""} · Notifications: {p.notify_mode}
              </p>
            </div>
            {p.active && p.email !== staff.email ? (
              <ActionForm action={deactivateStaffAction}>
                <input type="hidden" name="email" value={p.email} />
                <SubmitButton variant="outline">Remove access</SubmitButton>
              </ActionForm>
            ) : null}
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-accent">Add or update staff</h2>
        <ActionForm action={upsertStaffAction}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Email" htmlFor="s-email">
              <input id="s-email" name="email" type="email" required className={adminInput} />
            </Field>
            <Field label="Display name" htmlFor="s-name">
              <input id="s-name" name="display_name" required placeholder="Ms. McCloud" className={adminInput} />
            </Field>
            <Field label="Role" htmlFor="s-role">
              <select id="s-role" name="role" className={adminInput}>
                {(Object.keys(STAFF_ROLE_LABELS) as StaffRole[]).map((r) => (
                  <option key={r} value={r}>{STAFF_ROLE_LABELS[r]}</option>
                ))}
              </select>
            </Field>
            <Field label="Lane (lane heads only)" htmlFor="s-lane">
              <select id="s-lane" name="lane" className={adminInput}>
                <option value="">None</option>
                {Object.entries(LANES).map(([id, l]) => (
                  <option key={id} value={id}>{l.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Owner head" htmlFor="s-owner">
              <select id="s-owner" name="owner_head" className={adminInput}>
                <option value="">None</option>
                {OWNER_HEADS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Notifications" htmlFor="s-notify">
              <select id="s-notify" name="notify_mode" className={adminInput}>
                <option value="instant">Each new application</option>
                <option value="digest">Daily digest</option>
                <option value="off">Off</option>
              </select>
            </Field>
          </div>
          <div>
            <SubmitButton>Save staff</SubmitButton>
          </div>
        </ActionForm>
      </section>
    </div>
  )
}
