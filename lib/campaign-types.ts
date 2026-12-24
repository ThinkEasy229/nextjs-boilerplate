/**
 * Client-safe campaign types and constants (no server-only imports).
 * Shared by client components and the server-only lib/campaigns.ts data layer.
 */

export const CAMPAIGN_PHOTOS_BUCKET = "campaign-photos"

/** Categories a proof photo can belong to. */
export const PHOTO_CATEGORIES = ["vehicle", "wrap", "billboard", "install", "event", "other"] as const
export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number]

export function isPhotoCategory(value: unknown): value is PhotoCategory {
  return typeof value === "string" && (PHOTO_CATEGORIES as readonly string[]).includes(value)
}

export interface CampaignDetail {
  id: string
  clientId: string
  name: string
  description: string | null
  status: string
  isLive: boolean
  // Package
  packageTier: string | null
  addOns: string[]
  // Wrap specs
  wrapType: string | null
  wrapCoverage: string | null
  wrapDesigner: string | null
  productionVendor: string | null
  installDate: string | null
  wrapNotes: string | null
  // Markets / mileage
  markets: string[]
  monthlyMileageGoal: number | null
  // Schedule
  startDate: string | null
  targetLaunch: string | null
  goLiveDate: string | null
  opsNotes: string | null
  updatedAt: string | null
}

export interface CampaignAssignment {
  id: string
  projectId: string
  driverClerkId: string | null
  driverName: string | null
  vehicleLabel: string | null
  createdAt: string
}

export interface CampaignPhoto {
  id: string
  projectId: string
  storagePath: string
  caption: string | null
  category: PhotoCategory
  uploadedByName: string | null
  createdAt: string
  /** Signed URL for display, generated on read. */
  url: string | null
}

export interface ClientOption {
  id: string
  label: string
}
