import { Pill } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { fmt, stockStatus, type StockItem } from "@/data/systems"
import { statusTone } from "./status"

export function StockCard({ items }: { items: StockItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Pill className="size-4" /> Аптечка</CardTitle>
        <CardDescription>Фильтры, лекарства, спирт и расходники — сколько есть из положенного</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s) => {
          const status = stockStatus(s)
          return (
            <div key={s.name} className="flex flex-col gap-2">
              <div className="flex justify-between gap-2 text-sm">
                <span>{s.name}</span>
                <span className={cn("font-mono tabular-nums", statusTone[status].text)}>
                  {fmt(s.have, s.unit === "л" ? 1 : 0)} / {s.need} {s.unit}
                </span>
              </div>
              <Progress value={Math.min(100, (s.have / s.need) * 100)} aria-label={s.name} className={statusTone[status].bar} />
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
