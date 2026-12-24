"use client"

import { Button } from "@/components/ui/button"
import { openAssistant } from "./open-assistant"

interface PackageCTAProps {
  packageName: string
  isQuote: boolean
  featured: boolean
}

/**
 * Marketing CTA that opens the site assistant pre-loaded with a question about
 * the chosen package, so brand prospects go straight into a guided conversation
 * about pricing and fit.
 */
export function PackageCTA({ packageName, isQuote, featured }: PackageCTAProps) {
  return (
    <Button
      variant={featured ? "default" : "outline"}
      className="mt-6 w-full"
      onClick={() =>
        openAssistant({
          prompt: isQuote
            ? `I'd like a custom quote for the ${packageName} package. What do you need from me?`
            : `Tell me more about the ${packageName} package and how to get started.`,
        })
      }
    >
      {isQuote ? "Request a quote" : "Start this package"}
    </Button>
  )
}
