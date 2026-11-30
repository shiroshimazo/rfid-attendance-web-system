"use client"

import { GaugeIcon } from "lucide-react"

import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { ChartConfig } from "@/components/ui/Chart"
import { RadialStatusChart } from "@/features/attendance/RadialStatusChart"
import type { StatusSlice } from "@/features/reports/Panel"

const chartConfig = {
  present: { label: "Present", color: "var(--chart-2)" },
  late: { label: "Late", color: "var(--chart-4)" },
  absent: { label: "Absent", color: "var(--destructive)" },
} satisfies ChartConfig

export function StatusChart({ distribution }: { distribution: StatusSlice[] }) {
  const total = distribution.reduce((sum, slice) => sum + slice.count, 0)

  return (
    <Card className="flex flex-col" data-print="block">
      <CardHeader>
        <CardTitle>Attendance status</CardTitle>
        <CardDescription>
          Present, late, and absent records
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {total > 0 ? (
          <RadialStatusChart
            slices={distribution}
            config={chartConfig}
            headline={<SlidingNumber value={total} />}
            caption="records"
            ariaLabel="Attendance status distribution for the selected range"
          />
        ) : (
          <EmptyState
            icon={GaugeIcon}
            title="No attendance records"
            description="Choose dates with recorded attendance."
          />
        )}
      </CardContent>
    </Card>
  )
}
