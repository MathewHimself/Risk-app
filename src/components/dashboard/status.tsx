import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Status } from "@/data/systems"

export const STATUS_TEXT: Record<Status, string> = { ok: "Норма", warn: "Внимание", crit: "Критично" }

/** Цвета статусов: текст, фон, индикатор прогресса, точка. */
export const statusTone: Record<Status, { text: string; soft: string; bar: string; dot: string; border: string }> = {
  ok: { text: "text-emerald-400", soft: "bg-emerald-500/15", bar: "[&_[data-slot=progress-indicator]]:bg-emerald-500", dot: "bg-emerald-500", border: "border-l-emerald-500" },
  warn: { text: "text-amber-400", soft: "bg-amber-500/15", bar: "[&_[data-slot=progress-indicator]]:bg-amber-500", dot: "bg-amber-500", border: "border-l-amber-500" },
  crit: { text: "text-red-400", soft: "bg-red-500/15", bar: "[&_[data-slot=progress-indicator]]:bg-red-500", dot: "bg-red-500", border: "border-l-red-500" },
}

export function StatusBadge({ status, children, className }: { status: Status; children?: React.ReactNode; className?: string }) {
  const t = statusTone[status]
  return (
    <Badge variant="secondary" className={cn(t.soft, t.text, className)}>
      <span className={cn("size-1.5 rounded-full", t.dot, status === "crit" && "animate-pulse")} />
      {children ?? STATUS_TEXT[status]}
    </Badge>
  )
}
