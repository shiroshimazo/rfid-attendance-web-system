"use client"

import { LineChartIcon } from "lucide-react"

import { ReportDataArea } from "@/features/reports/ReportLoading"
import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { AttendanceCalendarChart } from "@/features/attendance/AttendanceCalendarChart"
import { buildAttendanceHeatmap } from "@/features/attendance/AttendanceHeatmap"
import type { ReportsRange } from "@/features/reports/Range"
import type { SummaryPoint } from "@/features/reports/Panel"

export function SummaryChart({
  summary,
  rangeLabel,
  range,
}: {
  summary: SummaryPoint[]
  range: ReportsRange
  rangeLabel: string
}) {
  const heatmap = buildAttendanceHeatmap(summary.map(point => ({ ...point, key: point.date })), range)
  return (
    <Card className="@container/chart min-w-0" data-print="block">
      <CardHeader>
        <CardTitle>Attendance summary</CardTitle>
        <CardDescription>
          Daily attendance rate, {rangeLabel}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col justify-center gap-4">
        <ReportDataArea>
          {summary.some(point => point.rate !== null) ? (
            <AttendanceCalendarChart {...heatmap} />
          ) : (
            <EmptyState
              icon={LineChartIcon}
              title="No attendance in this range"
              description="Choose another date range."
            />
          )}
        </ReportDataArea>
      </CardContent>
    </Card>
  )
}
