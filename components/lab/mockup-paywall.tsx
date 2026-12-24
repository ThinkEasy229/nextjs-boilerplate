"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { startCreditCheckoutAction } from "@/app/generator-credit-actions"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { CREDIT_PACKS, FREE_GENERATIONS, formatPackPrice } from "@/lib/generator-packs"

export function MockupPaywall({
  open,
  onOpenChange,
  isSignedIn,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  isSignedIn: boolean
}) {
  const pathname = usePathname() || "/"
  const [pendingPack, setPendingPack] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const signInHref = `/sign-in?redirect_url=${encodeURIComponent(pathname)}`

  function buy(packId: string) {
    setPendingPack(packId)
    startTransition(async () => {
      const res = await startCreditCheckoutAction(packId, pathname)
      setPendingPack(null)
      if (res.needsSignIn) {
        window.location.href = signInHref
        return
      }
      if (!res.ok || !res.url) {
        toast.error(res.message)
        return
      }
      // Stripe Checkout can't run inside an iframe (like the v0 preview), so open it in a new tab there.
      if (window.self !== window.top) window.open(res.url, "_blank", "noopener")
      else window.location.href = res.url
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-balance">{`You've used your ${FREE_GENERATIONS} free mockups`}</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty leading-relaxed">
            Grab a mockup pack to keep designing. Every image the lab makes uses one mockup, and a failed render never
            counts.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <ul className="flex flex-col gap-3">
          {CREDIT_PACKS.map((pack) => (
            <li
              key={pack.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground"
            >
              <div className="flex flex-col">
                <span className="font-semibold">{pack.name}</span>
                <span className="text-sm text-muted-foreground">{pack.perMockup}</span>
              </div>
              {isSignedIn ? (
                <Button onClick={() => buy(pack.id)} disabled={isPending} aria-label={`Buy ${pack.name} for ${formatPackPrice(pack.priceInCents)}`}>
                  {pendingPack === pack.id ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {formatPackPrice(pack.priceInCents)}
                </Button>
              ) : (
                <span className="font-semibold">{formatPackPrice(pack.priceInCents)}</span>
              )}
            </li>
          ))}
        </ul>

        <AlertDialogFooter>
          <AlertDialogCancel>Not now</AlertDialogCancel>
          {isSignedIn ? null : (
            <Button render={<Link href={signInHref} />} nativeButton={false}>
              Sign in to buy
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
