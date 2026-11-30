"use client"

import { GaugeIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { useMemo } from "react"

import { RadarArea } from "@/components/charts/RadarArea"
import { RadarAxis } from "@/components/charts/RadarAxis"
import { RadarChart } from "@/components/charts/RadarChart"
import { RadarGrid } from "@/components/charts/RadarGrid"
import { RadarLabels } from "@/components/charts/RadarLabels"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { StatusSlice } from "@/features/attendance/Dashboard"

const chartConfig = {
  present: { label: "Present", color: "var(--chart-2)" },
  late: { label: "Late", color: "var(--chart-4)" },
  absent: { label: "Absent", color: "var(--destructive)" },
  norecord: { label: "No tap yet", color: "var(--muted-foreground)" },
  noclasses: { label: "No classes", color: "var(--chart-3)" },
  onlinemanual: { label: "Online / manual", color: "var(--chart-5)" },
}

const radarMetrics = Object.entries(chartConfig).map(([key, { label }]) => ({ key, label }))

export function AttendanceDistributionChart({
  distribution,
  attendanceRate,
}: {
  distribution: StatusSlice[]
  attendanceRate: number | null
}) {
  const reduceMotion = useReducedMotion()
  const total = distribution.reduce((sum, slice) => sum + slice.count, 0)
  const rows = useMemo(() => Object.entries(chartConfig).map(([key, config]) => {
    const count = distribution.find(slice => slice.status.toLowerCase() === key)?.count ?? 0
    return { key, ...config, count, share: total > 0 ? (count / total) * 100 : 0 }
  }), [distribution, total])
  const radarData = useMemo(() => [{
    label: "Students",
    color: "var(--chart-2)",
    values: Object.fromEntries(rows.map(row => [row.key, row.share])),
  }], [rows])

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Attendance status</CardTitle>
        <CardDescription>Student share (%) by status, including calendar exceptions and missing taps.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {total > 0 ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-3">
              <dl>
                <dt className="text-xs text-muted-foreground">Attendance rate</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">
                  {attendanceRate === null ? "—" : <SlidingNumber value={attendanceRate} decimalPlaces={1} suffix="%" />}
                </dd>
              </dl>
              <p className="text-xs text-muted-foreground"><SlidingNumber value={total} /> students</p>
            </div>
            <div role="img" aria-label="Attendance status distribution for today, as a percentage of students" className="mx-auto w-full max-w-80 [--chart-background:var(--card)] [--chart-foreground-muted:var(--muted-foreground)] [--chart-label:var(--muted-foreground)]">
              <RadarChart data={radarData} metrics={radarMetrics} margin={56} animate={!reduceMotion}>
                <RadarGrid />
                <RadarAxis />
                <RadarLabels offset={16} />
                <RadarArea index={0} />
              </RadarChart>
            </div>
            <ul aria-label="Attendance status breakdown" className="grid gap-2.5 text-sm">
              {rows.map(row => (
                <li key={row.key} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="flex-1 text-muted-foreground">{row.label}</span>
                  <span className="font-medium tabular-nums"><SlidingNumber value={row.count} /></span>
                  <span className="w-14 text-right text-xs text-muted-foreground tabular-nums"><SlidingNumber value={row.share} decimalPlaces={1} suffix="%" /></span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyState
            icon={GaugeIcon}
            title="No students to chart"
            description="Add active students to see today's attendance statuses."
          />
        )}
      </CardContent>
    </Card>
  )
}
