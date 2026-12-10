import { useEffect, useMemo, useState } from "react"
import { HeartPulse, Rocket, ShieldAlert, ShieldCheck, Siren, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MetricCard } from "@/components/dashboard/metric-card"
import { StockCard } from "@/components/dashboard/stock-card"
import { UnitList } from "@/components/dashboard/unit-list"
import { StatusBadge, statusTone } from "@/components/dashboard/status"
import { cn } from "@/lib/utils"
import {
  BAYS, BEACONS, GROUPS, MEDKIT, METRICS, metricStatus, stockStatus, worst,
  type Metric, type Status, type TabId,
} from "@/data/systems"

const TABS: { id: TabId; num: string; title: string; icon: typeof Zap }[] = [
  { id: "life", num: "01", title: "Жизнеобеспечение", icon: HeartPulse },
  { id: "energy", num: "02", title: "Энергетика", icon: Zap },
  { id: "safety", num: "03", title: "Безопасность ракеты", icon: ShieldAlert },
]

const tick = (list: Metric[]) =>
  list.map((m) => {
    const noise = (Math.random() * 2 - 1) * m.drift
    return { ...m, value: Math.min(m.max, Math.max(m.min, m.value + noise + m.trend)) }
  })

const initialTab = (): TabId => {
  const h = location.hash.slice(1)
  return TABS.some((t) => t.id === h) ? (h as TabId) : "life"
}

export default function App() {
  const [metrics, setMetrics] = useState(METRICS)
  const [sim, setSim] = useState(true)
  const [tab, setTab] = useState<TabId>(initialTab)
  const [activeBeacons, setActiveBeacons] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!sim) return
    const id = setInterval(() => setMetrics(tick), 1500)
    return () => clearInterval(id)
  }, [sim])

  useEffect(() => { history.replaceState(null, "", "#" + tab) }, [tab])

  const toggleBeacon = (id: string) =>
    setActiveBeacons((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  // Статусы по вкладкам: худший статус и число отклонений
  const summary = useMemo(() => {
    const byTab: Record<TabId, Status[]> = { life: [], energy: [], safety: [] }
    metrics.forEach((m) => byTab[m.tab].push(metricStatus(m)))
    MEDKIT.forEach((s) => byTab.life.push(stockStatus(s)))
    BEACONS.forEach((u) => byTab.safety.push(activeBeacons.has(u.id) ? "crit" : u.status))
    BAYS.forEach((u) => byTab.safety.push(u.status))
    const result = {} as Record<TabId, { status: Status; count: number }>
    for (const t of TABS) {
      result[t.id] = { status: worst(byTab[t.id]), count: byTab[t.id].filter((s) => s !== "ok").length }
    }
    return result
  }, [metrics, activeBeacons])

  const total = TABS.reduce((n, t) => n + summary[t.id].count, 0)
  const overall = worst(TABS.map((t) => summary[t.id].status))

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Rocket className="size-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">Risk App</h1>
              <p className="text-sm text-muted-foreground">Мониторинг систем ракеты</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <StatusBadge status={overall} className="h-7 px-3 text-sm">
              {total === 0 ? "Все системы в норме" : `${overall === "crit" ? "Критично" : "Внимание"}: отклонений — ${total}`}
            </StatusBadge>
            <div className="flex items-center gap-2">
              <Switch id="sim" checked={sim} onCheckedChange={setSim} />
              <Label htmlFor="sim">Симуляция</Label>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="gap-6">
          <div className="overflow-x-auto">
            <TabsList className="h-auto">
              {TABS.map((t) => {
                const s = summary[t.id]
                return (
                  <TabsTrigger key={t.id} value={t.id} className="h-9 gap-2 px-3">
                    <span className="font-mono text-xs text-muted-foreground">{t.num}</span>
                    <t.icon />
                    {t.title}
                    {s.count > 0 && (
                      <Badge className={cn("h-5 min-w-5 px-1.5 text-background", statusTone[s.status].dot)}>{s.count}</Badge>
                    )}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>

          {TABS.map((t) => (
            <TabsContent key={t.id} value={t.id} className="flex flex-col gap-8">
              {GROUPS[t.id].map((g) => (
                <section key={g.id} className="flex flex-col gap-3">
                  <h2 className="flex items-center gap-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    <g.icon className="size-4" /> {g.title}
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {metrics.filter((m) => m.group === g.id).map((m) => <MetricCard key={m.id} metric={m} />)}
                  </div>
                </section>
              ))}

              {t.id === "life" && <StockCard items={MEDKIT} />}

              {t.id === "safety" && (
                <div className="grid gap-3 lg:grid-cols-2">
                  <UnitList
                    title="Аварийные маяки"
                    description="Радиомаяки для передачи сигнала бедствия"
                    icon={Siren}
                    units={BEACONS}
                    active={activeBeacons}
                    onToggle={toggleBeacon}
                  />
                  <UnitList
                    title="Аварийные отсеки"
                    description="Спасательные капсулы и защищённые помещения"
                    icon={ShieldCheck}
                    units={BAYS}
                  />
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  )
}
