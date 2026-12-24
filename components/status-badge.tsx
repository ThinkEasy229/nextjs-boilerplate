import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/types"

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  draft: "bg-muted text-muted-foreground border-border",
  submitted: "bg-accent/15 text-accent-foreground border-accent/40",
  under_review: "bg-chart-4/15 text-foreground border-chart-4/40",
  approved: "bg-emerald-500/15 text-emerald-700 border-emerald-500/40 dark:text-emerald-300",
  rejected: "bg-destructive/12 text-destructive border-destructive/35",
}

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", STATUS_STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </Badge>
  )
}
