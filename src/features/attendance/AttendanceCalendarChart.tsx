"use client"

import * as React from "react"
import { format } from "date-fns"
import { HeatmapCells, HeatmapChart, HeatmapInteractionBoundary, HeatmapInteractionProvider, HeatmapLegend, HeatmapTooltip, HeatmapXAxis, HeatmapYAxis } from "@/components/charts/heatmap"
import { formatNumber } from "@/lib/Format"
import type { buildAttendanceHeatmap } from "@/features/attendance/AttendanceHeatmap"

export function AttendanceCalendarChart({ columns, points, displayRange, referenceWeeks = 26 }: ReturnType<typeof buildAttendanceHeatmap> & { referenceWeeks?: number }) {
  const byDate = React.useMemo(() => new Map(points.map(point => [point.key, point])), [points])
  const tooltipLabel = React.useCallback((_level: number, date: Date) => {
    const point = byDate.get(format(date, "yyyy-MM-dd"))
    return point?.rate == null
      ? "No attendance rate"
      : `${formatNumber(point.present)} present · ${formatNumber(point.absent)} absent`
  }, [byDate])

  return (
    <HeatmapInteractionProvider>
      <HeatmapInteractionBoundary className="space-y-4">
        <div className="overflow-x-auto" role="region" aria-label="Attendance rate calendar" tabIndex={0}>
          <div className="mx-auto" style={{
            width: `calc((100% - 56px) * ${columns.length / referenceWeeks} + 56px)`,
            minWidth: columns.length * 18 + 56,
            maxWidth: columns.length * 28 + 56,
          }}>
            <HeatmapChart data={columns} layout="fluid" className="[--heatmap-enter-transform:none]">
              <HeatmapCells displayRange={displayRange} />
              <HeatmapXAxis displayRange={displayRange} />
              <HeatmapYAxis />
              <HeatmapTooltip formatLabel={tooltipLabel} />
            </HeatmapChart>
          </div>
        </div>
        <HeatmapLegend lessLabel="No rate" moreLabel="High attendance" />
      </HeatmapInteractionBoundary>
    </HeatmapInteractionProvider>
  )
}
