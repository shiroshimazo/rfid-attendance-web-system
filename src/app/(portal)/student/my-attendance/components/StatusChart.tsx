"use client"

import { useMemo } from "react"
import { useReducedMotion } from "motion/react"
import { GaugeIcon } from "lucide-react"

import { RadarChart } from "@/components/charts/RadarChart"
import { RadarGrid } from "@/components/charts/RadarGrid"
import { RadarAxis } from "@/components/charts/RadarAxis"
import { RadarLabels } from "@/components/charts/RadarLabels"
import { RadarArea } from "@/components/charts/RadarArea"
import { EmptyState } from "@/components/EmptyState"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import type { StudentAttendanceKpis } from "@/features/attendance/StudentAttendance"
import { formatNumber, formatPercent } from "@/lib/Format"

const metrics = [
  { key: "present", label: "On time" },
  { key: "late", label: "Late" },
  { key: "absent", label: "Absent" },
  { key: "noclasses", label: "No classes" },
  { key: "onlinemanual", label: "Online / manual" },
]

export function StatusChart({ kpis }: { kpis: StudentAttendanceKpis }) {
  const reduceMotion = useReducedMotion()
  const total = kpis.totalPresent + kpis.totalAbsent + kpis.noClasses + kpis.onlineManual
  const counts = useMemo(() => ({
    present: kpis.totalPresent - kpis.totalLate,
    late: kpis.totalLate,
    absent: kpis.totalAbsent,
    noclasses: kpis.noClasses,
    onlinemanual: kpis.onlineManual,
  }), [kpis.totalPresent, kpis.totalLate, kpis.totalAbsent, kpis.noClasses, kpis.onlineManual])
  const data = useMemo(() => [{
    label: "Attendance",
    color: "var(--chart-2)",
    values: Object.fromEntries(Object.entries(counts).map(([key, count]) => [
      key, total > 0 ? count / total * 100 : 0,
    ])),
  }], [counts, total])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance breakdown</CardTitle>
        <CardDescription>All-time campus records (%).</CardDescription>
      </CardHeader>
      <CardContent className="@container">
        {total > 0 ? (
          <div className="mx-auto grid max-w-md items-center gap-6 @min-[640px]:max-w-3xl @min-[640px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <RadarChart
              data={data}
              metrics={metrics}
              animate={!reduceMotion}
              className="[--chart-background:var(--card)] [--chart-foreground-muted:var(--muted-foreground)] [--chart-label:var(--muted-foreground)]"
            >
              <RadarGrid />
              <RadarAxis />
              <RadarLabels />
              <RadarArea index={0} />
            </RadarChart>
            <dl className="space-y-2 text-sm">
              {metrics.map(metric => (
                <div key={metric.key} className="flex justify-between gap-4">
                  <dt>{metric.label}</dt>
                  <dd className="tabular-nums">
                    {formatNumber(counts[metric.key as keyof typeof counts])} days
                    {" ("}{formatPercent(data[0].values[metric.key])}{")"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <EmptyState
            icon={GaugeIcon}
            title="No attendance yet"
            description="Check again after your first tap."
          />
        )}
      </CardContent>
    </Card>
  )
}
