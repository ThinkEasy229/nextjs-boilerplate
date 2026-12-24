import { ActionForm, Field, SubmitButton, adminInput } from "@/components/hiring/admin/action-form"
import { getRateCards } from "@/lib/hiring/admin-data"
import { derivedRates, money } from "@/lib/hiring/rates"
import { can, requireStaff } from "@/lib/hiring/staff"
import { addRateCardAction } from "../actions"

export default async function RateCardsPage() {
  const staff = await requireStaff()
  const showClient = can.seeClientRates(staff)
  const [active, all] = await Promise.all([getRateCards(staff), getRateCards(staff, { includeHistory: true })])
  const history = all.filter((r) => !r.active)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Rate cards</h1>
        <p className="text-sm text-muted-foreground">
          Internal only. Locked Dec 24 day-rate structure. Day rate covers up to 8 hours; every other figure is derived.
          {showClient ? " Client charge is visible to Zay, Mrs. Wade, and Ms. McCloud only." : ""}
        </p>
      </header>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-card text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-3">Role</th>
              <th scope="col" className="px-3 py-3">Side</th>
              <th scope="col" className="px-3 py-3">Day (≤8h)</th>
              <th scope="col" className="px-3 py-3">Half-day</th>
              <th scope="col" className="px-3 py-3">Hourly</th>
              <th scope="col" className="px-3 py-3">OT / hr</th>
              <th scope="col" className="px-3 py-3">Weekly</th>
              <th scope="col" className="px-3 py-3">Monthly</th>
              <th scope="col" className="px-3 py-3">Effective</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {active.flatMap((r) => {
              const sides: [string, number][] = [["Worker", r.worker_day_rate]]
              if (showClient && r.client_day_rate != null) sides.push(["Client", r.client_day_rate])
              return sides.map(([side, rate], i) => {
                const d = derivedRates(rate)
                return (
                  <tr key={`${r.id}-${side}`}>
                    <td className="px-3 py-3 font-semibold text-foreground">{i === 0 ? r.role_label : ""}</td>
                    <td className="px-3 py-3 text-muted-foreground">{side}</td>
                    {[d.day, d.halfDay, d.hourly, d.overtimeHourly, d.weekly, d.monthly].map((n, j) => (
                      <td key={j} className="px-3 py-3 tabular-nums text-foreground">{money(n)}</td>
                    ))}
                    <td className="px-3 py-3 text-muted-foreground">{i === 0 ? r.effective_from : ""}</td>
                  </tr>
                )
              })
            })}
          </tbody>
        </table>
      </div>

      {can.editRates(staff) ? (
        <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-accent">New effective-dated rate (Zay only)</h2>
          <p className="text-sm text-muted-foreground">Creates a new row and retires the old one. Confirmed bookings keep their original snapshot.</p>
          <ActionForm action={addRateCardAction}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <Field label="Role" htmlFor="r-role">
                <select id="r-role" name="role" className={adminInput}>
                  {active.map((r) => (
                    <option key={r.role} value={r.role}>{r.role_label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Worker day rate" htmlFor="r-worker">
                <input id="r-worker" name="worker_day_rate" type="number" min={1} step="0.01" required className={adminInput} />
              </Field>
              <Field label="Client day rate" htmlFor="r-client">
                <input id="r-client" name="client_day_rate" type="number" min={1} step="0.01" required className={adminInput} />
              </Field>
              <Field label="Effective from" htmlFor="r-date">
                <input id="r-date" name="effective_from" type="date" required className={adminInput} />
              </Field>
            </div>
            <div>
              <SubmitButton>Save new rate</SubmitButton>
            </div>
          </ActionForm>
        </section>
      ) : null}

      {history.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-accent">History</h2>
          <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            {history.map((r) => (
              <li key={r.id}>
                {r.role_label}: {money(r.worker_day_rate)} worker{showClient && r.client_day_rate != null ? ` / ${money(r.client_day_rate)} client` : ""} from {r.effective_from} ({r.created_by})
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
