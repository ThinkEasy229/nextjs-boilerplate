export type VehicleId = "sedan" | "suv" | "pickup" | "van"

export interface VehicleOption {
  id: VehicleId
  name: string
  /** Approx wrap coverage in square feet — drives the mock coverage readout. */
  coverageSqFt: number
}

export const VEHICLES: VehicleOption[] = [
  { id: "sedan", name: "Sedan", coverageSqFt: 250 },
  { id: "suv", name: "SUV", coverageSqFt: 300 },
  { id: "pickup", name: "Pickup", coverageSqFt: 280 },
  { id: "van", name: "Van", coverageSqFt: 420 },
]

export interface WrapColor {
  id: string
  name: string
  /** Base body hex used to paint the vehicle body. */
  hex: string
}

/**
 * Selectable wrap colors. These are product content (a paint picker), not the
 * app's UI theme, so a broad palette is intentional and expected here.
 */
export const WRAP_COLORS: WrapColor[] = [
  { id: "electric-blue", name: "Electric Blue", hex: "#2f6bff" },
  { id: "sunset-orange", name: "Sunset Orange", hex: "#ff6a2c" },
  { id: "viper-red", name: "Viper Red", hex: "#e01e37" },
  { id: "midnight", name: "Midnight", hex: "#1b2333" },
  { id: "arctic-white", name: "Arctic White", hex: "#eef2f7" },
  { id: "lime-punch", name: "Lime Punch", hex: "#b6f02c" },
  { id: "royal-purple", name: "Royal Purple", hex: "#7b2ff7" },
  { id: "graphite", name: "Graphite", hex: "#4b5262" },
  { id: "gold-rush", name: "Gold Rush", hex: "#e6b325" },
  { id: "teal-storm", name: "Teal Storm", hex: "#12b3a6" },
]

export interface FinishOption {
  id: string
  name: string
  description: string
}

export const FINISHES: FinishOption[] = [
  { id: "gloss", name: "Gloss", description: "High-shine, showroom reflective" },
  { id: "matte", name: "Matte", description: "Flat, stealthy, no glare" },
  { id: "metallic", name: "Metallic", description: "Fine metal-fleck sparkle" },
  { id: "satin", name: "Satin", description: "Soft sheen between gloss and matte" },
]

export interface WrapStyle {
  id: string
  name: string
  description: string
}

export const WRAP_STYLES: WrapStyle[] = [
  { id: "solid", name: "Solid", description: "Single full-body color" },
  { id: "racing", name: "Racing Stripes", description: "Twin center stripes" },
  { id: "twotone", name: "Two-Tone", description: "Split upper / lower body" },
  { id: "geo", name: "Geo Fade", description: "Angular accent panel" },
]

export const DEFAULT_CONFIG = {
  vehicle: "suv" as VehicleId,
  color: "electric-blue",
  finish: "gloss",
  style: "racing",
  accent: "sunset-orange",
}

export function colorById(id: string): WrapColor {
  return WRAP_COLORS.find((c) => c.id === id) ?? WRAP_COLORS[0]
}

/** A complete wrap selection captured from the studio, used for submission. */
export interface WrapConfig {
  vehicleId: string
  colorId: string
  finishId: string
  styleId: string
  /** Optional secondary accent color; only meaningful for multi-color styles. */
  accentId: string | null
}

export function getVehicleById(id: string): VehicleOption | undefined {
  return VEHICLES.find((v) => v.id === id)
}

export function getColorById(id: string): WrapColor | undefined {
  return WRAP_COLORS.find((c) => c.id === id)
}

export function getFinishById(id: string): FinishOption | undefined {
  return FINISHES.find((f) => f.id === id)
}

export function getStyleById(id: string): WrapStyle | undefined {
  return WRAP_STYLES.find((s) => s.id === id)
}

/** Accent colors reuse the wrap color palette. */
export function getAccentById(id: string): WrapColor | undefined {
  return WRAP_COLORS.find((c) => c.id === id)
}
