"use client"

import { LineChartIcon } from "lucide-react"

import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { AttendanceLineChart } from "@/features/attendance/AttendanceLineChart"
import type { SummaryPoint } from "@/features/reports/Panel"

export function SummaryChart({
  summary,
  rangeLabel,
}: {
  summary: SummaryPoint[]
  rangeLabel: string
}) {
  return (
    <Card className="@container/chart" data-print="block">
      <CardHeader>
        <CardTitle>Attendance summary</CardTitle>
        <CardDescription>
          Present and absent students per session day, {rangeLabel}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {summary.length > 0 ? (
          <AttendanceLineChart
            points={summary}
            label={`Daily attendance summary for ${rangeLabel}`}
            className="h-64 w-full"
          />
        ) : (
          <EmptyState
            icon={LineChartIcon}
            title="No attendance in this range"
            description="Choose more dates or wait for RFID taps."
          />
        )}
      </CardContent>
    </Card>
  )
}
