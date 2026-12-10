import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { fmt, metricStatus, pct, rangeText, type Metric } from "@/data/systems"
import { StatusBadge, statusTone } from "./status"

export function MetricCard({ metric: m }: { metric: Metric }) {
  const status = metricStatus(m)
  const Icon = m.icon
  return (
    <Card size="sm" className={cn("border-l-2", statusTone[status].border)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-normal text-muted-foreground">
          <Icon className="size-4" />
          {m.name}
        </CardTitle>
        <CardAction>
          <StatusBadge status={status} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="font-mono text-3xl font-semibold tabular-nums">
          {fmt(m.value, m.dec)}
          <span className="ml-1 text-sm font-normal text-muted-foreground">{m.unit}</span>
        </p>
        <Progress value={pct(m, m.value)} aria-label={m.name} className={statusTone[status].bar} />
        <CardDescription className="flex justify-between gap-2 text-xs">
          <span>{m.note ?? ""}</span>
          <span className="shrink-0">норма {rangeText(m)}</span>
        </CardDescription>
      </CardContent>
    </Card>
  )
}
