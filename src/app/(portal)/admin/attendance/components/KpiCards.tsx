"use client"

import { format, parseISO } from "date-fns"
import type { KeyboardEvent } from "react"
import {
  Clock4,
  CalendarOff,
  Laptop,
  UserRoundCheck,
  UserRoundX,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { AreaSparkline, useSparklineHover } from "@/components/charts/Sparkline"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { AttendancePanelKpiPoint, AttendancePanelKpis } from "@/features/attendance/Panel"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { formatNumber, formatPercent } from "@/lib/Format"

type KpiMetric = Exclude<keyof AttendancePanelKpis, "expectedStudents" | "noRecord">

interface KpiDefinition {
  label: string
  metric: KpiMetric
  icon: LucideIcon
  showShare?: boolean
}

const metrics: KpiDefinition[] = [
  { label: "Total students", metric: "totalStudents", icon: UsersRound },
  { label: "Present", metric: "present", icon: UserRoundCheck, showShare: true },
  { label: "Late", metric: "late", icon: Clock4, showShare: true },
  { label: "Absent", metric: "absent", icon: UserRoundX, showShare: true },
  { label: "No classes", metric: "noClasses", icon: CalendarOff },
  { label: "Online / manual", metric: "onlineManual", icon: Laptop },
]
const sparklineHeight = 48
const chartTransitionMs = 200
const sparklineFillOpacity = 0.4

function KpiCard({
  label, metric, icon: Icon, showShare, history, latest,
}: KpiDefinition & { history: AttendancePanelKpiPoint[]; latest: AttendancePanelKpiPoint }) {
  const hover = useSparklineHover<AttendancePanelKpiPoint>()
  const { index, sparklineProps } = hover
  const lastIndex = history.length - 1
  const selectedIndex = Math.min(index ?? lastIndex, lastIndex)
  const selected = index === null ? null : history[selectedIndex]
  const point = selected ?? latest
  const value = point.kpis[metric]
  const share = showShare && point.kpis.expectedStudents > 0
    ? formatPercent(value / point.kpis.expectedStudents * 100)
    : null
  const dateLabel = format(parseISO(point.date), "MMM d")
  const periodLabel = `${history.length} ${history.length === 1 ? "day" : "days"}`

  function handleHistoryKey(event: KeyboardEvent<HTMLDivElement>) {
    let nextIndex: number
    switch (event.key) {
      case "ArrowLeft": nextIndex = Math.max(0, selectedIndex - 1); break
      case "ArrowRight": nextIndex = Math.min(lastIndex, selectedIndex + 1); break
      case "Home": nextIndex = 0; break
      case "End": nextIndex = lastIndex; break
      case "Escape": sparklineProps.onHoverChange(null, null); return
      default: return
    }
    event.preventDefault()
    sparklineProps.onHoverChange(nextIndex, history[nextIndex])
  }

  return (
    <Card className="@container/card min-w-0 gap-4">
      <CardHeader>
        <div className="flex min-h-10 items-center justify-between gap-2">
          <h2 className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            <Icon aria-hidden className="size-4 shrink-0" />
            {label}
          </h2>
          <span aria-hidden="true" className="w-12 shrink-0 text-right text-xs text-muted-foreground">
            {selected ? dateLabel : periodLabel}
          </span>
        </div>
        <div aria-live="polite" aria-atomic="true" className="relative">
          <time dateTime={point.date} className="sr-only">{dateLabel}</time>
          <CardTitle className="flex h-9 min-w-0 items-center justify-between gap-2 text-2xl font-semibold tabular-nums @[16rem]/card:text-3xl">
            <span className="min-w-0 truncate" title={formatNumber(value)}>
              <span hidden={selected !== null}><SlidingNumber value={latest.kpis[metric]} /></span>
              {selected ? formatNumber(value) : null}
            </span>
            {share ? (
              <Badge variant="outline" className="shrink-0 tabular-nums">
                {share}<span className="sr-only"> of expected students</span>
              </Badge>
            ) : null}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div
          role="group"
          aria-label={`${label}, ${periodLabel}. Use Left and Right arrows to read daily values.`}
          aria-keyshortcuts="ArrowLeft ArrowRight Home End Escape"
          tabIndex={0}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
          onKeyDown={handleHistoryKey}
          onBlur={() => sparklineProps.onHoverChange(null, null)}
        >
          <AreaSparkline
            data={history.length === 1 ? [latest, latest] : history}
            dataKey={entry => entry.kpis[metric]}
            height={sparklineHeight}
            color="var(--chart-1)"
            fill="gradient"
            fillOpacity={sparklineFillOpacity}
            crosshair="solid"
            className="[--chart-crosshair:var(--muted-foreground)] [&_svg]:touch-auto!"
            hoverTransition={false}
            showHighlight={false}
            animationDuration={chartTransitionMs}
            dataTransitionDuration={chartTransitionMs}
            aria-label={`${label} for the selected date range`}
            {...sparklineProps}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function KpiCards({ kpiHistory }: { kpiHistory: AttendancePanelKpiPoint[] }) {
  const latest = kpiHistory[kpiHistory.length - 1]
  if (!latest) return null

  return (
    <section
      aria-label="Attendance summary"
      className="grid grid-flow-col auto-cols-[minmax(12rem,1fr)] gap-4 overflow-x-auto pb-1"
    >
      {metrics.map(definition => (
        <KpiCard key={definition.metric} {...definition} history={kpiHistory} latest={latest} />
      ))}
    </section>
  )
}
