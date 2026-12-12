"use client"

import { GaugeIcon } from "lucide-react"

import { RadarChart } from "@/components/charts/RadarChart"
import { RadarGrid } from "@/components/charts/RadarGrid"
import { RadarAxis } from "@/components/charts/RadarAxis"
import { RadarLabels } from "@/components/charts/RadarLabels"
import { RadarArea } from "@/components/charts/RadarArea"
import { useReducedMotion } from "motion/react"
import { formatNumber, formatPercent } from "@/lib/Format"
import { ReportDataArea } from "@/features/reports/ReportLoading"
import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { TeacherStatusSlice } from "@/features/reports/TeacherPanel"

export function StatusChart({
  distribution,
}: {
  distribution: TeacherStatusSlice[]
}) {
  const total = distribution.reduce((sum, slice) => sum + slice.count, 0)

  const reduceMotion = useReducedMotion()
  const metrics = distribution.map(({ status }) => ({ key: status, label: status }))
  const values = Object.fromEntries(distribution.map(({ status, count }) => [
    status, total > 0 ? count / total * 100 : 0,
  ]))
  const data = [{ label: "Attendance", color: "var(--chart-2)", values }]

  return (
    <Card className="flex flex-col" data-print="block">
      <CardHeader>
        <CardTitle>Attendance Status</CardTitle>
        <CardDescription>
          Share of present, late, and absent sessions
        </CardDescription>
      </CardHeader>
      <CardContent className="@container flex-1">
        <ReportDataArea>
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
                {distribution.map(({ status, count }) => (
                  <div key={status} className="flex justify-between gap-4">
                    <dt>{status}</dt>
                    <dd className="tabular-nums">
                      {formatNumber(count)} sessions
                      {" ("}{formatPercent(values[status])}{")"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <EmptyState
              icon={GaugeIcon}
              title="Nothing to chart yet"
              description="Attendance status appears once records exist in the selected range."
            />
          )}
        </ReportDataArea>
      </CardContent>
    </Card>
  )
}
