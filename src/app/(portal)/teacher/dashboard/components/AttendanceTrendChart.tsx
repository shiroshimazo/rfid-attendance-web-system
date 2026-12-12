"use client"

import * as React from "react"
import { CalendarDaysIcon } from "lucide-react"

import { AttendanceCalendarChart } from "@/features/attendance/AttendanceCalendarChart"
import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/Card"
import { buildAttendanceHeatmap } from "@/features/attendance/AttendanceHeatmap"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import type {
  TrendRange,
  TrendSeries,
} from "@/features/attendance/TeacherDashboard"

const ranges: Array<{ value: TrendRange; label: string; caption: string }> = [
  {
    value: "daily",
    label: "Daily",
    caption: "Last 14 session days",
  },
  {
    value: "weekly",
    label: "Weekly",
    caption: "Last 12 weeks",
  },
  {
    value: "monthly",
    label: "Monthly",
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
  const sixMonthHeatmap = React.useMemo(
    () => buildAttendanceHeatmap(trend.calendar, "monthly"),
    [trend.calendar]
  )
  const { columns, points } = React.useMemo(
    () => range === "monthly" ? sixMonthHeatmap : buildAttendanceHeatmap(trend.calendar, range),
    [trend.calendar, range, sixMonthHeatmap]
  )
  const activeRange = ranges.find((item) => item.value === range) ?? ranges[0]

  return (
    <Card className="@container/chart h-full min-w-0">
      <CardHeader>
        <CardTitle>Attendance Trend</CardTitle>
        <CardDescription>
          {activeRange.caption} · assigned students
        </CardDescription>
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
          <AttendanceCalendarChart key={range} columns={columns} points={points} referenceWeeks={sixMonthHeatmap.columns.length} />
        ) : (
          <EmptyState
            icon={CalendarDaysIcon}
            title={hasHistory ? "No RFID attendance rate yet" : "No attendance history yet"}
            description={hasHistory ? "No rate is available for days with only calendar exceptions or students with no tap yet." : "Trends appear once your assigned students record RFID taps."}
          />
        )}
      </CardContent>
    </Card>
  )
}
