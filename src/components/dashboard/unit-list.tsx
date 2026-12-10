import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Unit } from "@/data/systems"
import { StatusBadge } from "./status"

interface Props {
  title: string
  description: string
  icon: LucideIcon
  units: Unit[]
  active?: Set<string>
  onToggle?: (id: string) => void
}

export function UnitList({ title, description, icon: Icon, units, active, onToggle }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Icon className="size-4" /> {title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col">
        {units.map((u, i) => {
          const on = active?.has(u.id) ?? false
          return (
            <div key={u.id}>
              {i > 0 && <Separator className="my-3" />}
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{u.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{u.info}</p>
                </div>
                <StatusBadge status={on ? "crit" : u.status}>{on ? "Передаёт сигнал бедствия" : u.label}</StatusBadge>
                {u.canActivate && onToggle && (
                  <Button size="sm" variant={on ? "destructive" : "outline"} onClick={() => onToggle(u.id)}>
                    {on ? "Отключить" : "Активировать"}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
