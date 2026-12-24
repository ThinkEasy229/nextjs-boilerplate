// Locked Dec 24 day-rate structure. Every figure is derived from the day rate;
// the same percentages apply to worker pay and client charge so the split holds.

export type BookingType = "day" | "half_day" | "weekly_retainer" | "monthly_retainer"

export const BOOKING_TYPES: { id: BookingType; label: string }[] = [
  { id: "day", label: "Day (up to 8 hours)" },
  { id: "half_day", label: "Half-day (up to 4 hours)" },
  { id: "weekly_retainer", label: "Weekly retainer" },
  { id: "monthly_retainer", label: "Monthly retainer" },
]

export const HALF_DAY_PCT = 0.6
export const OVERTIME_MULTIPLIER = 1.5
export const WEEKLY_PCT = 0.9
export const WEEKLY_DAYS = 5
export const MONTHLY_PCT = 0.85
export const MONTHLY_DAYS = 20

export interface BookingInput {
  bookingType: BookingType
  scheduledDays: number
  retainerPeriods: number
  overtimeHours: number
}

const cents = (n: number) => Math.round(n * 100) / 100

export function impliedHourly(dayRate: number) {
  return dayRate / 8
}

export function overtimeHourly(dayRate: number) {
  return impliedHourly(dayRate) * OVERTIME_MULTIPLIER
}

export function computeTotal(dayRate: number, input: BookingInput): number {
  const overtime = input.bookingType === "half_day" ? 0 : input.overtimeHours * overtimeHourly(dayRate)
  switch (input.bookingType) {
    case "day":
      return cents(input.scheduledDays * dayRate + overtime)
    case "half_day":
      return cents(input.scheduledDays * dayRate * HALF_DAY_PCT)
    case "weekly_retainer":
      return cents(input.retainerPeriods * WEEKLY_DAYS * dayRate * WEEKLY_PCT + overtime)
    case "monthly_retainer":
      return cents(input.retainerPeriods * MONTHLY_DAYS * dayRate * MONTHLY_PCT + overtime)
  }
}

export function derivedRates(dayRate: number) {
  return {
    day: cents(dayRate),
    halfDay: cents(dayRate * HALF_DAY_PCT),
    hourly: cents(impliedHourly(dayRate)),
    overtimeHourly: cents(overtimeHourly(dayRate)),
    weekly: cents(WEEKLY_DAYS * dayRate * WEEKLY_PCT),
    monthly: cents(MONTHLY_DAYS * dayRate * MONTHLY_PCT),
  }
}

export const money = (n: number | string | null | undefined) =>
  n == null ? "—" : `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
