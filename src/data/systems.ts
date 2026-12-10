import type { LucideIcon } from "lucide-react"
import {
  Atom, Biohazard, BatteryCharging, CloudFog, Droplet, Droplets, Flame, FlaskConical, Fuel,
  Gauge, Heater, PlugZap, Radiation, Radio, SolarPanel, Sun, Thermometer, Timer, Trash2,
  Utensils, WifiOff, Wind, Zap,
} from "lucide-react"

export type Status = "ok" | "warn" | "crit"
export type TabId = "life" | "energy" | "safety"
type Range = [number | null, number | null]

/** ok — нормальный диапазон, warn — допустимый; за пределами warn — критично.
 *  drift — случайный разброс за тик симуляции, trend — постоянный расход за тик. */
export interface Metric {
  id: string
  tab: TabId
  group: string
  name: string
  unit: string
  icon: LucideIcon
  value: number
  min: number
  max: number
  ok: Range
  warn: Range
  drift: number
  trend: number
  dec: number
  note?: string
}

export interface StockItem { name: string; unit: string; have: number; need: number }

export interface Unit {
  id: string
  name: string
  info: string
  status: Status
  label: string
  canActivate?: boolean
}

export const GROUPS: Record<TabId, { id: string; title: string; icon: LucideIcon }[]> = {
  life: [{ id: "life-env", title: "Среда и ресурсы экипажа", icon: Wind }],
  energy: [
    { id: "energy-fuel", title: "Топливо", icon: Fuel },
    { id: "energy-power", title: "Электроэнергия", icon: Zap },
    { id: "energy-heat", title: "Теплоэнергия", icon: Flame },
    { id: "energy-nuclear", title: "Ядерное топливо", icon: Atom },
  ],
  safety: [{ id: "safety-signal", title: "Сигнал и связь", icon: Radio }],
}

export const METRICS: Metric[] = [
  // 01 — Жизнеобеспечение
  { id: "food", tab: "life", group: "life-env", name: "Еда", unit: "сут", icon: Utensils, value: 142, min: 0, max: 200, ok: [60, null], warn: [30, null], drift: 0, trend: -0.05, dec: 0, note: "Запас рационов на экипаж" },
  { id: "water", tab: "life", group: "life-env", name: "Вода", unit: "л", icon: Droplet, value: 1840, min: 0, max: 2500, ok: [800, null], warn: [400, null], drift: 4, trend: -1.2, dec: 0, note: "С учётом регенерации" },
  { id: "o2", tab: "life", group: "life-env", name: "Кислород O₂", unit: "%", icon: Wind, value: 20.9, min: 15, max: 25, ok: [19.5, 23.5], warn: [18, 24.5], drift: 0.08, trend: 0, dec: 1 },
  { id: "co2", tab: "life", group: "life-env", name: "Углекислый газ CO₂", unit: "%", icon: CloudFog, value: 0.32, min: 0, max: 1.5, ok: [null, 0.5], warn: [null, 1], drift: 0.02, trend: 0, dec: 2 },
  { id: "hum", tab: "life", group: "life-env", name: "Влажность", unit: "%", icon: Droplets, value: 46, min: 0, max: 100, ok: [30, 60], warn: [25, 70], drift: 0.8, trend: 0, dec: 0 },
  { id: "press", tab: "life", group: "life-env", name: "Давление", unit: "кПа", icon: Gauge, value: 101.3, min: 60, max: 120, ok: [95, 105], warn: [90, 108], drift: 0.2, trend: 0, dec: 1 },
  { id: "temp", tab: "life", group: "life-env", name: "Температура", unit: "°C", icon: Thermometer, value: 22.4, min: 10, max: 35, ok: [18, 26], warn: [16, 28], drift: 0.2, trend: 0, dec: 1 },
  { id: "tox", tab: "life", group: "life-env", name: "Вредные примеси", unit: "ПДК", icon: Biohazard, value: 0.18, min: 0, max: 2, ok: [null, 0.5], warn: [null, 1], drift: 0.02, trend: 0, dec: 2, note: "Доля от предельно допустимой концентрации" },
  { id: "light", tab: "life", group: "life-env", name: "Уровень света", unit: "лк", icon: Sun, value: 320, min: 0, max: 1000, ok: [200, 700], warn: [100, 900], drift: 10, trend: 0, dec: 0 },
  { id: "waste", tab: "life", group: "life-env", name: "Отходы", unit: "%", icon: Trash2, value: 38, min: 0, max: 100, ok: [null, 70], warn: [null, 90], drift: 0, trend: 0.08, dec: 0, note: "Заполнение контейнеров" },

  // 02 — Энергетика
  { id: "fuel", tab: "energy", group: "energy-fuel", name: "Основное топливо", unit: "%", icon: Fuel, value: 74, min: 0, max: 100, ok: [40, null], warn: [20, null], drift: 0, trend: -0.03, dec: 1 },
  { id: "oxid", tab: "energy", group: "energy-fuel", name: "Окислитель", unit: "%", icon: FlaskConical, value: 71, min: 0, max: 100, ok: [40, null], warn: [20, null], drift: 0, trend: -0.03, dec: 1 },
  { id: "tankp", tab: "energy", group: "energy-fuel", name: "Давление в баках", unit: "МПа", icon: Gauge, value: 0.32, min: 0, max: 0.6, ok: [0.25, 0.4], warn: [0.2, 0.45], drift: 0.005, trend: 0, dec: 2 },
  { id: "solar", tab: "energy", group: "energy-power", name: "Солнечные панели", unit: "кВт", icon: SolarPanel, value: 8.4, min: 0, max: 12, ok: [5, null], warn: [2, null], drift: 0.2, trend: 0, dec: 1, note: "Текущая выработка" },
  { id: "gen", tab: "energy", group: "energy-power", name: "Генераторы", unit: "кВт", icon: Zap, value: 3.2, min: 0, max: 6, ok: [2, 5.5], warn: [1, 5.9], drift: 0.1, trend: 0, dec: 1 },
  { id: "batt", tab: "energy", group: "energy-power", name: "Аккумуляторы", unit: "%", icon: BatteryCharging, value: 86, min: 0, max: 100, ok: [50, null], warn: [25, null], drift: 0.3, trend: 0, dec: 0, note: "Уровень заряда" },
  { id: "load", tab: "energy", group: "energy-power", name: "Потребление", unit: "кВт", icon: PlugZap, value: 9.6, min: 0, max: 18, ok: [null, 12], warn: [null, 15], drift: 0.25, trend: 0, dec: 1 },
  { id: "heat", tab: "energy", group: "energy-heat", name: "Теплоноситель", unit: "°C", icon: Heater, value: 44, min: 0, max: 90, ok: [30, 60], warn: [20, 70], drift: 0.5, trend: 0, dec: 0, note: "Температура в контуре" },
  { id: "radiat", tab: "energy", group: "energy-heat", name: "Сброс тепла радиаторами", unit: "кВт", icon: Flame, value: 11.2, min: 0, max: 20, ok: [8, 16], warn: [5, 18], drift: 0.2, trend: 0, dec: 1 },
  { id: "nfuel", tab: "energy", group: "energy-nuclear", name: "Запас ядерного топлива", unit: "%", icon: Atom, value: 91, min: 0, max: 100, ok: [30, null], warn: [15, null], drift: 0, trend: -0.005, dec: 1 },
  { id: "core", tab: "energy", group: "energy-nuclear", name: "Температура активной зоны", unit: "°C", icon: Thermometer, value: 540, min: 200, max: 800, ok: [400, 620], warn: [350, 680], drift: 4, trend: 0, dec: 0 },
  { id: "rad", tab: "energy", group: "energy-nuclear", name: "Радиационный фон", unit: "мЗв/сут", icon: Radiation, value: 0.42, min: 0, max: 3, ok: [null, 1], warn: [null, 2], drift: 0.03, trend: 0, dec: 2, note: "В жилом отсеке" },

  // 03 — Безопасность ракеты
  { id: "signal", tab: "safety", group: "safety-signal", name: "Уровень сигнала", unit: "дБм", icon: Radio, value: -78, min: -120, max: -40, ok: [-90, null], warn: [-105, null], drift: 1.5, trend: 0, dec: 0 },
  { id: "delay", tab: "safety", group: "safety-signal", name: "Задержка связи", unit: "с", icon: Timer, value: 1.3, min: 0, max: 10, ok: [null, 4], warn: [null, 7], drift: 0.05, trend: 0, dec: 1 },
  { id: "loss", tab: "safety", group: "safety-signal", name: "Потеря пакетов", unit: "%", icon: WifiOff, value: 0.8, min: 0, max: 20, ok: [null, 3], warn: [null, 8], drift: 0.2, trend: 0, dec: 1 },
]

export const MEDKIT: StockItem[] = [
  { name: "Воздушные фильтры", unit: "шт", have: 12, need: 16 },
  { name: "Фильтры для воды", unit: "шт", have: 6, need: 8 },
  { name: "Обезболивающие таблетки", unit: "шт", have: 48, need: 60 },
  { name: "Антибиотики", unit: "шт", have: 9, need: 30 },
  { name: "Йодид калия", unit: "шт", have: 40, need: 40 },
  { name: "Медицинский спирт", unit: "л", have: 2.4, need: 3 },
  { name: "Бинты и повязки", unit: "шт", have: 20, need: 20 },
  { name: "Шприцы", unit: "шт", have: 3, need: 25 },
  { name: "Средство от укачивания", unit: "шт", have: 30, need: 40 },
]

export const BEACONS: Unit[] = [
  { id: "b1", name: "Маяк №1 — носовой", info: "Батарея 98% · 406 МГц", status: "ok", label: "Готов", canActivate: true },
  { id: "b2", name: "Маяк №2 — кормовой", info: "Батарея 94% · 406 МГц", status: "ok", label: "Готов", canActivate: true },
  { id: "b3", name: "Маяк капсулы A", info: "Батарея 61% · 121,5 МГц", status: "warn", label: "Низкий заряд", canActivate: true },
  { id: "b4", name: "Маяк капсулы B", info: "Батарея 97% · 121,5 МГц", status: "ok", label: "Готов", canActivate: true },
]

export const BAYS: Unit[] = [
  { id: "c1", name: "Спасательная капсула A", info: "Мест 3 · герметична", status: "ok", label: "Готова" },
  { id: "c2", name: "Спасательная капсула B", info: "Мест 3 · герметична", status: "ok", label: "Готова" },
  { id: "c3", name: "Радиационное убежище", info: "Запас O₂ 72 ч", status: "ok", label: "Готово" },
  { id: "c4", name: "Шлюзовой отсек", info: "Давление 98,4 кПа", status: "warn", label: "Проверить уплотнитель" },
]

/* ---------- Логика статусов ---------- */
const inRange = (v: number, [lo, hi]: Range) => (lo === null || v >= lo) && (hi === null || v <= hi)

export const metricStatus = (m: Metric): Status =>
  inRange(m.value, m.ok) ? "ok" : inRange(m.value, m.warn) ? "warn" : "crit"

export const stockStatus = (s: StockItem): Status => {
  const r = s.have / s.need
  return r >= 0.7 ? "ok" : r >= 0.35 ? "warn" : "crit"
}

export const RANK: Record<Status, number> = { ok: 0, warn: 1, crit: 2 }
export const worst = (list: Status[]): Status =>
  list.reduce<Status>((a, b) => (RANK[b] > RANK[a] ? b : a), "ok")

export const pct = (m: Pick<Metric, "min" | "max">, v: number) =>
  Math.min(100, Math.max(0, ((v - m.min) / (m.max - m.min)) * 100))

export const fmt = (v: number, dec: number) =>
  v.toLocaleString("ru-RU", { minimumFractionDigits: dec, maximumFractionDigits: dec })

export const rangeText = (m: Metric) => {
  const [lo, hi] = m.ok
  if (lo !== null && hi !== null) return `${fmt(lo, m.dec)}–${fmt(hi, m.dec)} ${m.unit}`
  if (lo !== null) return `≥ ${fmt(lo, m.dec)} ${m.unit}`
  return `≤ ${fmt(hi as number, m.dec)} ${m.unit}`
}
