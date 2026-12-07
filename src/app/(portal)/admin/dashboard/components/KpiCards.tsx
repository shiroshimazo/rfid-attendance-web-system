"use client"

import { format, parseISO } from "date-fns"
import Link from "next/link"
import type { KeyboardEvent } from "react"
import {
  Clock4, ScanLine, TrendingDown, TrendingUp, UserRoundCheck,
  UserRoundX, UsersRound, type LucideIcon,
} from "lucide-react"

import { AreaSparkline, useSparklineHover } from "@/components/charts/Sparkline"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { Badge } from "@/components/ui/Badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import type { AdminDashboardData, DashboardKpis } from "@/features/attendance/Dashboard"
import type { DashboardKpiPoint } from "@/features/attendance/KpiHistory"
import { formatNumber, formatPercent } from "@/lib/Format"

type KpiMetric = Exclude<keyof DashboardKpis, "expectedStudents">

interface KpiCardProps {
  data: AdminDashboardData
  href: string
  label: string
  metric: KpiMetric
  icon: LucideIcon
  detail: string
}

const snappyHoverSpring = { stiffness: 600, damping: 45 }
const sparklineHeight = 48
const chartTransitionMs = 200

function handleHistoryKey(
  event: KeyboardEvent<HTMLDivElement>, history: DashboardKpiPoint[],
  index: number | null, select: (index: number | null, datum: DashboardKpiPoint | null) => void,
) {
  const lastIndex = history.length - 1
  if (lastIndex < 0) return
  let nextIndex = index ?? lastIndex
  switch (event.key) {
    case "ArrowLeft": nextIndex = Math.max(0, nextIndex - 1); break
    case "ArrowRight": nextIndex = Math.min(lastIndex, nextIndex + 1); break
    case "Home": nextIndex = 0; break
    case "End": nextIndex = lastIndex; break
    case "Escape": select(null, null); return
    default: return
  }
  event.preventDefault()
  select(nextIndex, history[nextIndex])
}

function rateTrend(history: DashboardKpiPoint[], index: number) {
  const current = history[index]?.attendanceRate
  const previous = history[index - 1]?.attendanceRate
  if (current == null || previous == null) return undefined
  const delta = current - previous
  return {
    direction: delta > 0.05 ? "up" : delta < -0.05 ? "down" : "flat",
    label: `${delta > 0 ? "+" : ""}${delta.toFixed(1)} pts`,
  }
}

function KpiCard({ data, href, label, metric, icon: Icon, detail }: KpiCardProps) {
  const hover = useSparklineHover<DashboardKpiPoint>()
  const point = hover.index === null ? null : data.kpiHistory[hover.index]
  const selected = point ?? data.kpis
  const value = selected[metric]
  const isRate = metric === "attendanceRate"
  const dateLabel = point ? format(parseISO(point.date), "MMM d") : "Today"
  const trend = isRate ? rateTrend(data.kpiHistory, hover.index ?? data.kpiHistory.length - 1) : undefined
  const TrendIcon = trend?.direction === "down" ? TrendingDown : TrendingUp
  const formattedValue = value === null ? "—" : isRate ? formatPercent(value) : formatNumber(value)

  return (
    <Card className="@container/card h-full min-w-0 gap-4">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-2">
          <CardDescription>
            <Link href={href} className="-my-3 flex min-h-11 items-center gap-2 rounded-sm underline decoration-muted-foreground/40 underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
            </Link>
          </CardDescription>
          <span className="shrink-0 text-xs text-muted-foreground">30 days</span>
        </div>
        <div aria-live="polite" aria-atomic="true" className="space-y-2">
          <CardTitle className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-2xl font-semibold tabular-nums @[16rem]/card:text-3xl">
            {value === null || hover.isHovering ? formattedValue : (
              <SlidingNumber value={value} decimalPlaces={isRate ? 1 : 0} suffix={isRate ? "%" : undefined} />
            )}
            {trend ? (
              <Badge variant="outline" className="gap-1 text-xs font-medium" title="Compared with previous day">
                {trend.direction === "flat" ? null : <TrendIcon aria-hidden className="size-3" />}
                {trend.label}
                <span className="sr-only"> compared with previous day</span>
              </Badge>
            ) : null}
          </CardTitle>
          <p className="text-xs text-muted-foreground"><time dateTime={point?.date ?? data.today}>{dateLabel}</time></p>
        </div>
      </CardHeader>
      <CardContent className="mt-auto space-y-3">
        <div
          role="group"
          aria-label={`${label}, last 30 days. Use Left and Right arrows to read daily values.`}
          aria-keyshortcuts="ArrowLeft ArrowRight Home End Escape"
          tabIndex={0}
          className="relative rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
          onKeyDown={event => handleHistoryKey(event, data.kpiHistory, hover.index, hover.sparklineProps.onHoverChange)}
          onBlur={() => hover.sparklineProps.onHoverChange(null, null)}
        >
          <AreaSparkline
            data={data.kpiHistory}
            dataKey={metric}
            height={sparklineHeight}
            color="var(--chart-1)"
            fill="gradient"
            crosshair="gradient"
            springConfig={snappyHoverSpring}
            animationDuration={chartTransitionMs}
            dataTransitionDuration={chartTransitionMs}
            aria-label={`${label} over the last 30 days`}
            {...hover.sparklineProps}
          />
          {data.kpiHistory.every(point => point[metric] === null) ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">No attendance data</span>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground text-pretty">{detail}</p>
      </CardContent>
    </Card>
  )
}

export function KpiCards({ data }: { data: AdminDashboardData }) {
  return (
    <section
      aria-label="Attendance summary"
      className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3 @7xl/main:grid-cols-6"
    >
      <KpiCard data={data} href="/admin/students" label="Active students" metric="totalStudents" icon={UsersRound} detail="Current active roster by registration date." />
      <KpiCard data={data} href={`/admin/attendance?date=${data.today}&status=Attended`} label="Present" metric="presentToday" icon={UserRoundCheck} detail="Includes late arrivals. Excludes calendar exceptions." />
      <KpiCard data={data} href={`/admin/attendance?date=${data.today}&status=Late`} label="Late" metric="lateToday" icon={Clock4} detail="Late arrivals count as present." />
      <KpiCard data={data} href={`/admin/attendance?date=${data.today}&status=Absent`} label="Absent" metric="absentToday" icon={UserRoundX} detail="Recorded absences only. Missing taps do not count." />
      <KpiCard data={data} href={`/admin/attendance?date=${data.today}`} label="Attendance rate" metric="attendanceRate" icon={TrendingUp} detail="Present / (present + absent). Excludes calendar exceptions." />
      <KpiCard data={data} href="/admin/live-monitoring" label="RFID taps" metric="rfidTapsToday" icon={ScanLine} detail="Includes time-in and time-out taps." />
    </section>
  )
}
