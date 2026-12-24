"use client"

import { Camera, Upload } from "lucide-react"
import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"

import { uploadPhotoAction, type CampaignActionState } from "@/app/campaign-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PHOTO_CATEGORIES, type CampaignDetail, type CampaignPhoto } from "@/lib/campaign-types"

const initialState: CampaignActionState = { ok: false, message: "" }

export function DriverCampaignPhotos({
  campaigns,
  photosByProject,
}: {
  campaigns: CampaignDetail[]
  photosByProject: Record<string, CampaignPhoto[]>
}) {
  const [state, action, pending] = useActionState(uploadPhotoAction, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.message) {
      if (state.ok) {
        toast.success(state.message)
        formRef.current?.reset()
      } else {
        toast.error(state.message)
      }
    }
  }, [state])

  if (campaigns.length === 0) {
    return (
      <div className="border border-dashed border-border bg-card p-8 text-center">
        <Camera className="mx-auto size-6 text-muted-foreground" />
        <p className="mt-3 font-semibold">No campaigns assigned yet</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Once ops assigns you to a campaign, you can upload photos of your wrapped vehicle here for the client to see.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <form ref={formRef} action={action} className="border border-border bg-card p-6">
        <h3 className="mb-4 flex items-center gap-2 font-serif text-xl font-black">
          <Camera className="size-5 text-accent" /> Upload a campaign photo
        </h3>
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="driver-photo-campaign" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Campaign *
              </Label>
              <select
                id="driver-photo-campaign"
                name="project_id"
                required
                defaultValue={campaigns.length === 1 ? campaigns[0].id : ""}
                className="h-9 w-full border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
              >
                <option value="" disabled>
                  Select a campaign
                </option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="driver-photo-category" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Category
              </Label>
              <select
                id="driver-photo-category"
                name="category"
                defaultValue="vehicle"
                className="h-9 w-full border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
              >
                {PHOTO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="driver-photo-caption" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Caption
            </Label>
            <Input id="driver-photo-caption" name="caption" placeholder="e.g. Freshly wrapped, ready to roll" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="driver-photo-file" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Photo (JPG, PNG, WEBP, HEIC — max 10 MB) *
            </Label>
            <input
              id="driver-photo-file"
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
        </div>
      </form>

      {campaigns.map((c) => {
        const photos = photosByProject[c.id] ?? []
        return (
          <div key={c.id} className="border border-border bg-card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-black">{c.name}</h3>
              {c.isLive ? (
                <span className="flex items-center gap-1 bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                  <span className="size-1.5 rounded-full bg-accent" /> Live
                </span>
              ) : null}
            </div>
            {photos.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.map((p) => (
                  <li key={p.id} className="overflow-hidden border border-border bg-background">
                    {p.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.url || "/placeholder.svg"} alt={p.caption ?? "Campaign photo"} className="aspect-square w-full object-cover" />
                    ) : (
                      <div className="flex aspect-square items-center justify-center text-xs text-muted-foreground">
                        Unavailable
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No photos uploaded for this campaign yet.</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
