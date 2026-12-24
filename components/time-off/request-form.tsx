"use client"

import { CalendarClock, Loader2 } from "lucide-react"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { submitTimeOffRequestAction } from "@/app/hr-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const TYPES = ["Vacation", "Sick", "Personal", "Bereavement", "Unpaid", "Other"]

export function TimeOffRequestForm() {
  const [isPending, startTransition] = useTransition()
  const [type, setType] = useState("Vacation")
  const formRef = useRef<HTMLFormElement>(null)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set("type_name", type)
    startTransition(async () => {
      const res = await submitTimeOffRequestAction(formData)
      if (res.ok) {
        toast.success(res.message)
        formRef.current?.reset()
        setType("Vacation")
      } else {
        toast.error(res.message)
      }
    })
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form ref={formRef} onSubmit={onSubmit} className="grid gap-5">
          <div className="grid gap-1.5">
            <Label htmlFor="type_name">Type of time off</Label>
            <Select value={type} onValueChange={(v) => setType(v ?? "Vacation")}>
              <SelectTrigger id="type_name">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="start_date">Start date</Label>
              <Input id="start_date" name="start_date" type="date" required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="end_date">End date</Label>
              <Input id="end_date" name="end_date" type="date" required />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="note">Note (optional)</Label>
            <Textarea id="note" name="note" rows={3} placeholder="Anything HR should know about this request…" />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <CalendarClock className="size-4" aria-hidden="true" />
              )}
              Submit request
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
