/** Lab images every non-owner visitor can make before buying a pack. */
export const FREE_GENERATIONS = 2

export interface CreditPack {
  id: string
  name: string
  credits: number
  priceInCents: number
  perMockup: string
}

/** Source of truth for mockup pack pricing. Checkout and fulfillment read prices only from here. */
export const CREDIT_PACKS: CreditPack[] = [
  { id: "mockups-10", name: "10 mockups", credits: 10, priceInCents: 499, perMockup: "about $0.50 each" },
  { id: "mockups-25", name: "25 mockups", credits: 25, priceInCents: 999, perMockup: "about $0.40 each" },
]

export function getCreditPack(id: string | null | undefined): CreditPack | undefined {
  return CREDIT_PACKS.find((pack) => pack.id === id)
}

export function formatPackPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

/** Only same-site relative paths are allowed as post-checkout destinations. */
export function safeReturnPath(value: string | null | undefined): string {
  if (value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && value.length <= 200) {
    return value
  }
  return "/wrap-lab"
}

export const PAYWALL_MESSAGE = `You've used your ${FREE_GENERATIONS} free mockups. Grab a mockup pack to keep designing.`
