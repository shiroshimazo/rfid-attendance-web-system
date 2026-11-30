"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarDaysIcon } from "lucide-react"

import { EmptyState } from "@/components/EmptyState"
import { HeatmapCells, HeatmapChart, HeatmapInteractionBoundary, HeatmapInteractionProvider, HeatmapLegend, HeatmapTooltip, HeatmapXAxis, HeatmapYAxis } from "@/components/charts/heatmap"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/Card"
import { buildAttendanceHeatmap } from "@/features/attendance/AttendanceHeatmap"
import { formatNumber, formatPercent } from "@/lib/Format"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import type { TrendRange, TrendSeries } from "@/features/attendance/Dashboard"

const ranges: Array<{ value: TrendRange; label: string; caption: string }> = [
  {
    value: "daily",
    label: "Recent days",
    caption: "Last 14 session days",
  },
  {
    value: "weekly",
    label: "12 weeks",
    caption: "Last 12 weeks",
  },
  {
    value: "monthly",
    label: "6 months",
    caption: "Last 6 months",
  },
]

export function AttendanceTrendChart({
  trend,
  hasHistory,
}: {
  trend: TrendSeries
  hasHistory: boolean
}) {
  const [range, setRange] = React.useState<TrendRange>("monthly")
  const { columns, points } = React.useMemo(
    () => buildAttendanceHeatmap(trend.calendar, range),
    [trend.calendar, range]
  )
  const byDate = React.useMemo(() => new Map(points.map(point => [point.key, point])), [points])
  const activeRange = ranges.find((item) => item.value === range) ?? ranges[0]
  const tooltipLabel = React.useCallback((_level: number, date: Date) => {
    const point = byDate.get(format(date, "yyyy-MM-dd"))
    return point?.rate == null
      ? "No recorded attendance rate"
      : `${formatPercent(point.rate)} attendance rate · ${formatNumber(point.present)} present · ${formatNumber(point.absent)} absent`
  }, [byDate])

  return (
    <Card className="@container/chart h-full">
      <CardHeader>
        <CardTitle>Attendance trend</CardTitle>
        <CardDescription>Daily attendance rate. {activeRange.caption}. Excludes calendar exceptions.</CardDescription>
        <CardAction>
          <Tabs
            value={range}
            onValueChange={(value) => setRange(value as TrendRange)}
            className="hidden @sm/chart:block"
          >
            <TabsList aria-label="Attendance trend range">
              {ranges.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Select
            value={range}
            onValueChange={(value) => setRange(value as TrendRange)}
          >
            <SelectTrigger
              size="sm"
              aria-label="Attendance trend range"
              className="w-32 @sm/chart:hidden"
            >
              <SelectValue>{activeRange.label}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              {ranges.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col justify-center gap-4">
        {hasHistory && points.some(point => point.rate !== null) ? (
          <HeatmapInteractionProvider>
            <HeatmapInteractionBoundary className="space-y-4">
              <div className="overflow-x-auto" role="region" aria-label="Attendance rate calendar" tabIndex={0}>
                <div className="mx-auto w-full" style={{ minWidth: columns.length * 18 + 56, maxWidth: columns.length * 28 + 56 }}>
                  <HeatmapChart data={columns} layout="fluid" revealSignature={range}>
                    <HeatmapCells />
                    <HeatmapXAxis />
                    <HeatmapYAxis />
                    <HeatmapTooltip formatLabel={tooltipLabel} />
                  </HeatmapChart>
                </div>
              </div>
              <HeatmapLegend lessLabel="No rate" moreLabel="75–100%" />
              <p className="text-xs text-muted-foreground">Each cell is one day. Rate bands: 0–&lt;25%, 25–&lt;50%, 50–&lt;75%, 75–100%. Empty cells have no rate.</p>
              <details className="text-sm">
                <summary className="cursor-pointer underline underline-offset-4">View daily values</summary>
                <div className="mt-3 max-h-48 overflow-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <caption className="sr-only">Daily attendance values for {activeRange.caption.toLowerCase()}</caption>
                    <thead><tr><th scope="col" className="py-2">Date</th><th scope="col" className="text-right">Present</th><th scope="col" className="text-right">Absent</th><th scope="col" className="text-right">Rate</th></tr></thead>
                    <tbody>{points.map(point => <tr key={point.key} className="border-t"><th scope="row" className="py-2 font-normal">{point.key}</th><td className="text-right">{formatNumber(point.present)}</td><td className="text-right">{formatNumber(point.absent)}</td><td className="text-right">{point.rate === null ? "—" : formatPercent(point.rate)}</td></tr>)}</tbody>
                  </table>
                </div>
              </details>
            </HeatmapInteractionBoundary>
          </HeatmapInteractionProvider>
        ) : (
          <EmptyState
            icon={CalendarDaysIcon}
            title={hasHistory ? "No recorded attendance rate" : "No attendance history yet"}
            description={hasHistory ? "No rate (—) is available for calendar exceptions or students with no tap." : "Trends appear when RFID taps are recorded."}
          />
        )}
      </CardContent>
    </Card>
  )
}
