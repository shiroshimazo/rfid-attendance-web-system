"use client"

import { useMemo } from "react"
import { format, parseISO } from "date-fns"
import { TableDateRangeFilter } from "@/components/TableFilters"
import { Label } from "@/components/ui/Label"
import { useMonitoringUpdate } from "./MonitoringUpdateProvider"

export function MonitoringDateFilter({ from, to }: { from: string; to: string }) {
  const update = useMonitoringUpdate()
  const value = useMemo(() => ({ from: parseISO(from), to: parseISO(to) }), [from, to])
  if (!update) throw Error("Monitoring date filter requires MonitoringUpdateProvider")

  return (
    <div className="grid w-72 max-w-full grid-cols-1 gap-1">
      <Label htmlFor="monitoring-dates">Date range</Label>
      <TableDateRangeFilter
        id="monitoring-dates"
        value={value}
        allowFuture
        resetOnSelect
        className="w-full"
        onApply={range => {
          if (range?.from) update.applyRange(format(range.from, "yyyy-MM-dd"), format(range.to ?? range.from, "yyyy-MM-dd"))
        }}
      />
    </div>
  )
}
