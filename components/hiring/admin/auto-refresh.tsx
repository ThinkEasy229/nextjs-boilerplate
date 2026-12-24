"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter()
  const [updated, setUpdated] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return
      router.refresh()
      setUpdated(new Date())
    }, seconds * 1000)
    return () => clearInterval(timer)
  }, [router, seconds])

  return (
    <p className="text-xs text-muted-foreground" aria-live="off">
      Live — refreshes every {seconds}s. Last update {updated.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}
    </p>
  )
}
