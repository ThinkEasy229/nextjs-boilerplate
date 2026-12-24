"use client"

import { SignInButton, SignUpButton } from "@clerk/nextjs"
import { ArrowRight, IdCard, ShieldCheck } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/**
 * Shown on /apply when the visitor is not signed in. Gives applicants clear
 * sign-in and create-account actions. Both open Clerk in a modal and return
 * the user straight back to /apply so they land on their application.
 */
export function ApplyAuthGate({ returnTo = "/apply", roleLabel }: { returnTo?: string; roleLabel?: string }) {
  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent/15 text-accent"
          aria-hidden="true"
        >
          <IdCard className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Sign in to {roleLabel ? `apply for the ${roleLabel} role` : "start your application"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Create a free account or sign in to begin your application. Your progress is saved to your
            account, so you can resume anytime and track your status after you submit.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SignUpButton mode="modal" forceRedirectUrl={returnTo} signInForceRedirectUrl={returnTo}>
          <button type="button" className={buttonVariants({ size: "lg" }) + " w-full sm:w-auto"}>
            Create an account <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </SignUpButton>
        <SignInButton mode="modal" forceRedirectUrl={returnTo} signUpForceRedirectUrl={returnTo}>
          <button
            type="button"
            className={buttonVariants({ variant: "outline", size: "lg" }) + " w-full sm:w-auto"}
          >
            Sign in
          </button>
        </SignInButton>
      </div>

      <div className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
        <span>Your information is private and only shared with the Think Easy Agency recruiting team.</span>
      </div>
    </Card>
  )
}
