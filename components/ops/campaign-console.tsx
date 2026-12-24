"use client"

import { CheckCircle2, ImageIcon, PauseCircle, Pencil, Plus, Trash2, Truck, Upload, X } from "lucide-react"
import { useActionState, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import {
  addAssignmentAction,
  createCampaignAction,
  deletePhotoAction,
  removeAssignmentAction,
  setCampaignLiveAction,
  updateCampaignAction,
  uploadPhotoAction,
  type CampaignActionState,
} from "@/app/campaign-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CAMPAIGN_ADDONS, CAMPAIGN_PACKAGES } from "@/lib/packages"
import {
  PHOTO_CATEGORIES,
  type CampaignAssignment,
  type CampaignDetail,
  type CampaignPhoto,
  type ClientOption,
} from "@/lib/campaign-types"
import type { StaffMember } from "@/lib/staff"

const STATUS_OPTIONS = ["consultation", "planning", "active", "review", "complete", "paused"]

const initialState: CampaignActionState = { ok: false, message: "" }

function fieldLabel(id: string, label: string, required?: boolean) {
  return (
    <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {label}
      {required ? " *" : ""}
    </Label>
  )
}

/** Shared native select styled like the app's inputs. */
function NativeSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="h-9 w-full border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
    />
  )
}

export function CampaignConsole({
  campaigns,
  clients,
  drivers,
  assignmentsByProject,
  photosByProject,
}: {
  campaigns: CampaignDetail[]
  clients: ClientOption[]
  drivers: StaffMember[]
  assignmentsByProject: Record<string, CampaignAssignment[]>
  photosByProject: Record<string, CampaignPhoto[]>
}) {
  const [selectedId, setSelectedId] = useState<string | null>(campaigns[0]?.id ?? null)
  const [creating, setCreating] = useState(campaigns.length === 0)
  const selected = useMemo(() => campaigns.find((c) => c.id === selectedId) ?? null, [campaigns, selectedId])

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,300px)_1fr]">
      <aside className="flex flex-col gap-3">
        <Button type="button" onClick={() => setCreating(true)} className="w-full font-bold">
          <Plus className="size-4" /> New campaign
        </Button>
        <p className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Campaigns ({campaigns.length})
        </p>
        <ul className="flex flex-col gap-2">
          {campaigns.map((c) => {
            const isActive = c.id === selectedId && !creating
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id)
                    setCreating(false)
                  }}
                  className={`w-full border p-3 text-left transition-colors ${
                    isActive ? "border-accent bg-accent/5" : "border-border bg-card hover:border-muted-foreground/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-foreground">{c.name}</span>
                    {c.isLive ? (
                      <span className="flex shrink-0 items-center gap-1 bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                        <span className="size-1.5 rounded-full bg-accent" /> Live
                      </span>
                    ) : (
                      <span className="shrink-0 bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        {c.status}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {c.packageTier ?? "No package set"} · {photosByProject[c.id]?.length ?? 0} photos
                  </p>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      <div>
        {creating ? (
          <CreateCampaignForm clients={clients} onDone={() => setCreating(false)} />
        ) : selected ? (
          <CampaignEditor
            key={selected.id}
            campaign={selected}
            drivers={drivers}
            assignments={assignmentsByProject[selected.id] ?? []}
            photos={photosByProject[selected.id] ?? []}
          />
        ) : (
          <div className="border border-dashed border-border bg-card p-10 text-center">
            <p className="font-semibold">No campaign selected</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Create a campaign to start capturing package, wrap, and driver details.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Create                                                                     */
/* -------------------------------------------------------------------------- */

function CreateCampaignForm({ clients, onDone }: { clients: ClientOption[]; onDone: () => void }) {
  const [state, action, pending] = useActionState(createCampaignAction, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.message) {
      if (state.ok) {
        toast.success(state.message)
        formRef.current?.reset()
        onDone()
      } else {
        toast.error(state.message)
      }
    }
  }, [state, onDone])

  return (
    <section className="border border-border bg-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-black">New campaign</h2>
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          <X className="size-4" /> Cancel
        </Button>
      </div>
      {clients.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No clients exist yet. Add a client first, then create a campaign for them.
        </p>
      ) : (
        <form ref={formRef} action={action} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              {fieldLabel("create-client", "Client", true)}
              <NativeSelect id="create-client" name="client_id" required defaultValue="">
                <option value="" disabled>
                  Select a client
                </option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              {fieldLabel("create-name", "Campaign name", true)}
              <Input id="create-name" name="name" required placeholder="e.g. Summer Rideshare Push" />
            </div>
          </div>
          <CampaignFields />
          <div className="flex justify-end">
            <Button type="submit" disabled={pending} className="font-bold">
              {pending ? "Creating..." : "Create campaign"}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Edit                                                                       */
/* -------------------------------------------------------------------------- */

function CampaignEditor({
  campaign,
  drivers,
  assignments,
  photos,
}: {
  campaign: CampaignDetail
  drivers: StaffMember[]
  assignments: CampaignAssignment[]
  photos: CampaignPhoto[]
}) {
  return (
    <div className="flex flex-col gap-8">
      <LiveToggle campaign={campaign} />
      <CampaignDetailsForm campaign={campaign} />
      <AssignmentsSection campaign={campaign} drivers={drivers} assignments={assignments} />
      <PhotosSection campaign={campaign} photos={photos} />
    </div>
  )
}

function LiveToggle({ campaign }: { campaign: CampaignDetail }) {
  const [state, action, pending] = useActionState(setCampaignLiveAction, initialState)
  useEffect(() => {
    if (state.message) (state.ok ? toast.success : toast.error)(state.message)
  }, [state])

  return (
    <section
      className={`flex flex-col gap-3 border p-5 sm:flex-row sm:items-center sm:justify-between ${
        campaign.isLive ? "border-accent bg-accent/5" : "border-border bg-card"
      }`}
    >
      <div className="flex items-center gap-3">
        {campaign.isLive ? (
          <CheckCircle2 className="size-6 text-accent" />
        ) : (
          <PauseCircle className="size-6 text-muted-foreground" />
        )}
        <div>
          <p className="font-serif text-lg font-black">{campaign.isLive ? "Campaign is LIVE" : "Campaign not live"}</p>
          <p className="text-sm text-muted-foreground">
            {campaign.isLive
              ? "Clients see this campaign as active and on the road."
              : "Flip to live once the wrap is installed and the driver is on the road."}
          </p>
        </div>
      </div>
      <form action={action}>
        <input type="hidden" name="project_id" value={campaign.id} />
        <input type="hidden" name="is_live" value={campaign.isLive ? "false" : "true"} />
        <input type="hidden" name="go_live_date" value={new Date().toISOString().slice(0, 10)} />
        <Button type="submit" disabled={pending} variant={campaign.isLive ? "outline" : "default"} className="font-bold">
          {campaign.isLive ? "Pause campaign" : "Set live"}
        </Button>
      </form>
    </section>
  )
}

function CampaignDetailsForm({ campaign }: { campaign: CampaignDetail }) {
  const [state, action, pending] = useActionState(updateCampaignAction, initialState)
  useEffect(() => {
    if (state.message) (state.ok ? toast.success : toast.error)(state.message)
  }, [state])

  return (
    <section className="border border-border bg-card p-6">
      <h2 className="mb-5 font-serif text-2xl font-black">Campaign details</h2>
      <form action={action} className="flex flex-col gap-5">
        <input type="hidden" name="project_id" value={campaign.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            {fieldLabel("edit-name", "Campaign name", true)}
            <Input id="edit-name" name="name" required defaultValue={campaign.name} />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel("edit-status", "Status")}
            <NativeSelect id="edit-status" name="status" defaultValue={campaign.status}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {fieldLabel("edit-desc", "Description")}
          <Textarea id="edit-desc" name="description" rows={2} defaultValue={campaign.description ?? ""} />
        </div>
        <CampaignFields campaign={campaign} />
        <div className="flex justify-end">
          <Button type="submit" disabled={pending} className="font-bold">
            {pending ? "Saving..." : "Save details"}
          </Button>
        </div>
      </form>
    </section>
  )
}

/**
 * The shared operational fieldset used by both create and edit forms:
 * package, wrap specs, markets/mileage, and schedule.
 */
function CampaignFields({ campaign }: { campaign?: CampaignDetail }) {
  const uid = campaign ? `edit-${campaign.id}` : "create"
  return (
    <div className="flex flex-col gap-6">
      {/* Package */}
      <fieldset className="flex flex-col gap-4 border-t border-border pt-4">
        <legend className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Package</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-package`, "Package tier")}
            <NativeSelect id={`${uid}-package`} name="package_tier" defaultValue={campaign?.packageTier ?? ""}>
              <option value="">Not set</option>
              {CAMPAIGN_PACKAGES.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} ({p.priceLabel})
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-addons`, "Add-ons (comma separated)")}
            <Input
              id={`${uid}-addons`}
              name="add_ons"
              defaultValue={campaign?.addOns.join(", ") ?? ""}
              placeholder={CAMPAIGN_ADDONS[0]?.name}
            />
          </div>
        </div>
      </fieldset>

      {/* Wrap specs */}
      <fieldset className="flex flex-col gap-4 border-t border-border pt-4">
        <legend className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Wrap specifications</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-wraptype`, "Wrap type")}
            <Input id={`${uid}-wraptype`} name="wrap_type" defaultValue={campaign?.wrapType ?? ""} placeholder="Full vinyl" />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-coverage`, "Coverage")}
            <Input
              id={`${uid}-coverage`}
              name="wrap_coverage"
              defaultValue={campaign?.wrapCoverage ?? ""}
              placeholder="Full / partial / spot"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-designer`, "Designer")}
            <Input id={`${uid}-designer`} name="wrap_designer" defaultValue={campaign?.wrapDesigner ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-vendor`, "Production vendor")}
            <Input id={`${uid}-vendor`} name="production_vendor" defaultValue={campaign?.productionVendor ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-install`, "Install date")}
            <Input id={`${uid}-install`} name="install_date" type="date" defaultValue={campaign?.installDate ?? ""} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {fieldLabel(`${uid}-wrapnotes`, "Wrap notes")}
          <Textarea id={`${uid}-wrapnotes`} name="wrap_notes" rows={2} defaultValue={campaign?.wrapNotes ?? ""} />
        </div>
      </fieldset>

      {/* Markets & schedule */}
      <fieldset className="flex flex-col gap-4 border-t border-border pt-4">
        <legend className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Markets & schedule</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-markets`, "Markets (comma separated)")}
            <Input
              id={`${uid}-markets`}
              name="markets"
              defaultValue={campaign?.markets.join(", ") ?? ""}
              placeholder="Tampa, St. Pete, Clearwater"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-mileage`, "Monthly mileage goal")}
            <Input
              id={`${uid}-mileage`}
              name="monthly_mileage_goal"
              type="number"
              min="0"
              defaultValue={campaign?.monthlyMileageGoal ?? ""}
              placeholder="1500"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-start`, "Start date")}
            <Input id={`${uid}-start`} name="start_date" type="date" defaultValue={campaign?.startDate ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`${uid}-golive`, "Go-live date")}
            <Input id={`${uid}-golive`} name="go_live_date" type="date" defaultValue={campaign?.goLiveDate ?? ""} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {fieldLabel(`${uid}-opsnotes`, "Internal ops notes")}
          <Textarea id={`${uid}-opsnotes`} name="ops_notes" rows={2} defaultValue={campaign?.opsNotes ?? ""} />
        </div>
      </fieldset>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Assignments                                                                */
/* -------------------------------------------------------------------------- */

function AssignmentsSection({
  campaign,
  drivers,
  assignments,
}: {
  campaign: CampaignDetail
  drivers: StaffMember[]
  assignments: CampaignAssignment[]
}) {
  const [state, action, pending] = useActionState(addAssignmentAction, initialState)
  const [removeState, removeAction] = useActionState(removeAssignmentAction, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.message) {
      if (state.ok) {
        toast.success(state.message)
        formRef.current?.reset()
      } else toast.error(state.message)
    }
  }, [state])
  useEffect(() => {
    if (removeState.message) (removeState.ok ? toast.success : toast.error)(removeState.message)
  }, [removeState])

  return (
    <section className="border border-border bg-card p-6">
      <h2 className="mb-5 flex items-center gap-2 font-serif text-2xl font-black">
        <Truck className="size-5 text-accent" /> Driver & vehicle
      </h2>

      {assignments.length > 0 ? (
        <ul className="mb-5 flex flex-col gap-2">
          {assignments.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 border border-border bg-background p-3">
              <div>
                <p className="font-semibold">{a.driverName ?? "Unassigned driver"}</p>
                <p className="text-sm text-muted-foreground">{a.vehicleLabel ?? "No vehicle label"}</p>
              </div>
              <form action={removeAction}>
                <input type="hidden" name="assignment_id" value={a.id} />
                <input type="hidden" name="project_id" value={campaign.id} />
                <Button type="submit" variant="ghost" size="sm" aria-label="Remove assignment">
                  <Trash2 className="size-4" />
                </Button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-5 text-sm text-muted-foreground">No driver or vehicle assigned yet.</p>
      )}

      <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="flex flex-col gap-1.5">
          {fieldLabel(`assign-driver-${campaign.id}`, "Driver")}
          <NativeSelect id={`assign-driver-${campaign.id}`} name="driver" defaultValue="">
            <option value="">No driver</option>
            {drivers.map((d) => (
              <option key={d.id} value={`${d.id}|${d.name}`}>
                {d.name}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          {fieldLabel(`assign-vehicle-${campaign.id}`, "Vehicle label")}
          <Input id={`assign-vehicle-${campaign.id}`} name="vehicle_label" placeholder="2021 White Toyota Camry" />
        </div>
        <input type="hidden" name="project_id" value={campaign.id} />
        <Button type="submit" disabled={pending} className="font-bold">
          <Plus className="size-4" /> Add
        </Button>
      </form>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Photos                                                                     */
/* -------------------------------------------------------------------------- */

function PhotosSection({ campaign, photos }: { campaign: CampaignDetail; photos: CampaignPhoto[] }) {
  const [state, action, pending] = useActionState(uploadPhotoAction, initialState)
  const [deleteState, deleteAction] = useActionState(deletePhotoAction, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.message) {
      if (state.ok) {
        toast.success(state.message)
        formRef.current?.reset()
      } else toast.error(state.message)
    }
  }, [state])
  useEffect(() => {
    if (deleteState.message) (deleteState.ok ? toast.success : toast.error)(deleteState.message)
  }, [deleteState])

  return (
    <section className="border border-border bg-card p-6">
      <h2 className="mb-5 flex items-center gap-2 font-serif text-2xl font-black">
        <ImageIcon className="size-5 text-accent" /> Completion photos
      </h2>

      {photos.length > 0 ? (
        <ul className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {photos.map((p) => (
            <li key={p.id} className="group overflow-hidden border border-border bg-background">
              {p.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.url || "/placeholder.svg"} alt={p.caption ?? "Campaign photo"} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center text-xs text-muted-foreground">
                  Unavailable
                </div>
              )}
              <div className="flex items-start justify-between gap-2 p-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold capitalize">{p.category}</p>
                  {p.caption ? <p className="truncate text-xs text-muted-foreground">{p.caption}</p> : null}
                </div>
                <form action={deleteAction}>
                  <input type="hidden" name="photo_id" value={p.id} />
                  <input type="hidden" name="project_id" value={campaign.id} />
                  <Button type="submit" variant="ghost" size="sm" aria-label="Delete photo">
                    <Trash2 className="size-4" />
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-6 text-sm text-muted-foreground">
          No photos yet. Upload completed wrap, billboard, or vehicle photos here — your client sees them on their
          dashboard.
        </p>
      )}

      <form ref={formRef} action={action} className="flex flex-col gap-3 border-t border-border pt-5">
        <input type="hidden" name="project_id" value={campaign.id} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`photo-cat-${campaign.id}`, "Category")}
            <NativeSelect id={`photo-cat-${campaign.id}`} name="category" defaultValue="vehicle">
              {PHOTO_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1.5">
            {fieldLabel(`photo-cap-${campaign.id}`, "Caption")}
            <Input id={`photo-cap-${campaign.id}`} name="caption" placeholder="Optional caption" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {fieldLabel(`photo-file-${campaign.id}`, "Photo (JPG, PNG, WEBP, HEIC — max 10 MB)")}
          <input
            id={`photo-file-${campaign.id}`}
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            required
            className="text-sm text-muted-foreground file:mr-3 file:border file:border-border file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-semibold"
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={pending} className="font-bold">
            <Upload className="size-4" /> {pending ? "Uploading..." : "Upload photo"}
          </Button>
        </div>
      </form>
    </section>
  )
}
