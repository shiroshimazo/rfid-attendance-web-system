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
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { StatusSlice } from "@/features/attendance/TeacherDashboard"

const chartConfig = {
  present: { label: "Present", color: "var(--chart-2)" },
  late: { label: "Late", color: "var(--chart-4)" },
  absent: { label: "Absent", color: "var(--destructive)" },
  norecord: { label: "No tap recorded yet", color: "var(--muted-foreground)" },
  noclasses: { label: "No classes", color: "var(--chart-3)" },
  onlinemanual: { label: "Online / manual", color: "var(--chart-5)" },
}

export function AttendanceDistributionChart({
  distribution,
}: {
  distribution: StatusSlice[]
}) {
  const reduceMotion = useReducedMotion()
  const total = distribution.reduce((sum, slice) => sum + slice.count, 0)
  const rows = useMemo(() => Object.entries(chartConfig).map(([key, config]) => {
    const count = distribution.find(slice => slice.status.toLowerCase() === key)?.count ?? 0
    return { key, ...config, count, share: total > 0 ? (count / total) * 100 : 0 }
  }), [distribution, total])
  const radarMetrics = useMemo(() => rows.map(({ key, label }) => ({ key, label })), [rows])
  const radarData = useMemo(() => [{
    label: "Students",
    color: "var(--chart-2)",
    values: Object.fromEntries(rows.map(row => [row.key, row.share])),
  }], [rows])

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Today&apos;s Attendance</CardTitle>
        <CardDescription>
          Campus RFID status, including students with no tap yet.
        </CardDescription>
        {total > 0 && <CardAction className="text-xs text-muted-foreground"><SlidingNumber value={total} /> students</CardAction>}
      </CardHeader>
      <CardContent className="@container/status flex-1">
        {total > 0 ? (
          <div className="grid items-center gap-4 @md/status:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div role="img" aria-label="Attendance status distribution for today" className="mx-auto w-full max-w-56 @md/status:max-w-[17rem] [--chart-background:var(--card)] [--chart-foreground-muted:var(--muted-foreground)] [--chart-label:var(--muted-foreground)]">
              <RadarChart data={radarData} metrics={radarMetrics} margin={20} animate={!reduceMotion}>
                <RadarGrid />
                <RadarAxis />
                <RadarLabels offset={10} />
                <RadarArea index={0} />
              </RadarChart>
            </div>
            <ul aria-label="Attendance status breakdown" className="grid gap-2.5 text-sm">
              {rows.map(row => (
                <li key={row.key} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="flex-1 text-muted-foreground">{row.label}</span>
                  <span className="font-medium tabular-nums"><SlidingNumber value={row.count} /></span>
                  <span className="w-12 text-right tabular-nums text-muted-foreground">{row.share.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyState
            icon={GaugeIcon}
            title="No assigned students to chart"
            description="Students in your class assignments appear here once enrolled."
          />
        )}
      </CardContent>
    </Card>
  )
}
