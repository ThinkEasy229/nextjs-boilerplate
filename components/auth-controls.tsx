"use client"

import { SignInButton, UserButton, useUser } from "@clerk/nextjs"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"

export function AuthControls({ roleLabel }: { roleLabel?: string }) {
  const { isLoaded, isSignedIn } = useUser()

  // Until Clerk hydrates, render a stable placeholder to avoid layout shift.
  if (!isLoaded) {
    return <div className="h-9 w-24" aria-hidden="true" />
  }

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-3">
        {roleLabel && (
          <span className="hidden rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground sm:inline">
            {roleLabel}
          </span>
        )}
        <UserButton appearance={{ elements: { avatarBox: "h-9 w-9" } }} />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <SignInButton mode="modal">
        <button type="button" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Sign in
        </button>
      </SignInButton>
      <Button render={<Link href="/apply" />} nativeButton={false} size="sm">
        Apply now
      </Button>
    </div>
  )
}
