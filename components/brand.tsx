"use client"

import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

/**
 * The official Think Easy Marketing & Content Agency logo supplied by the owner.
 * Do not recreate, recolor, separate, or substitute any portion of this lockup.
 */
export function SiteLogo({
  className,
  href = "/",
  showWordmark: _showWordmark = true,
}: {
  className?: string
  href?: string
  showWordmark?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center", className)}
      aria-label="Think Easy Marketing and Content Agency home"
    >
      <span className="relative block h-12 w-32 overflow-hidden bg-white sm:w-36">
        <Image
          src="/images/think-easy-official.png"
          alt="Think Easy Marketing & Content Agency"
          fill
          priority
          className="scale-[2.75] object-contain"
          sizes="144px"
        />
      </span>
    </Link>
  )
}
