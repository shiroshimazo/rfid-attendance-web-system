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
import type { ReportsRange, TeacherSummaryPoint } from "@/features/reports/TeacherPanel"

export function SummaryChart({
  summary,
  rangeLabel,
  range,
}: {
  summary: TeacherSummaryPoint[]
  range: ReportsRange
  rangeLabel: string
}) {
  const heatmap = buildAttendanceHeatmap(summary.map(point => ({ ...point, key: point.date })), range)

  return (
    <Card className="@container/chart" data-print="block">
      <CardHeader>
        <CardTitle>Attendance Summary</CardTitle>
        <CardDescription>
          Daily attendance rate for assigned students,{" "}
          {rangeLabel}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReportDataArea>
          {summary.length > 0 ? (
            <AttendanceCalendarChart {...heatmap} />
          ) : (
            <EmptyState
              icon={LineChartIcon}
              title="No attendance in this range"
              description="Pick a wider date range, or wait for RFID taps to create records."
            />
          )}
        </ReportDataArea>
      </CardContent>
    </Card>
  )
}
