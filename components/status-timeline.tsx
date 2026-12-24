import { STATUS_LABELS, type ApplicationEvent } from "@/lib/types"

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

function describe(event: ApplicationEvent): string {
  if (event.event_type === "submitted") return "Application submitted"
  if (event.event_type === "assigned") return event.note ?? "Recruiter assignment updated"
  if (event.event_type === "status_change" && event.to_status) {
    return `Status changed to “${STATUS_LABELS[event.to_status]}”`
  }
  return event.event_type
}

export function StatusTimeline({ events }: { events: ApplicationEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">No activity yet.</p>
  }

  return (
    <ol className="relative flex flex-col gap-5 border-l border-border pl-6">
      {events.map((event) => (
        <li key={event.id} className="relative">
          <span
            className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-accent bg-background"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-foreground">{describe(event)}</p>
          {event.note && event.event_type === "status_change" && (
            <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{event.note}</p>
          )}
          <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(event.created_at)}</p>
        </li>
      ))}
    </ol>
  )
}
