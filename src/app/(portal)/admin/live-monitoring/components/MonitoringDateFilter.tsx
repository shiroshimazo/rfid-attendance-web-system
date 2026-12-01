"use client"

import { useMemo } from "react"
import { format, parseISO } from "date-fns"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { Label } from "@/components/ui/Label"
import { useMonitoringUpdate } from "./MonitoringUpdateProvider"

export function MonitoringDateFilter({ from, to }: { from: string; to: string }) {
  const update = useMonitoringUpdate()
  const value = useMemo(() => ({ from: parseISO(from), to: parseISO(to) }), [from, to])
  if (!update) throw Error("Monitoring date filter requires MonitoringUpdateProvider")

  return (
    <div className="w-full min-w-0 space-y-1 sm:w-72">
      <Label htmlFor="monitoring-dates">Date range</Label>
      <DateRangePicker
        id="monitoring-dates"
        value={value}
        numberOfMonths={1}
        showMobilePresets
        className="h-8 gap-1 px-2 pointer-coarse:min-h-11 [&_div]:gap-1"
        onApply={range => {
          if (range?.from) update.applyRange(format(range.from, "yyyy-MM-dd"), format(range.to ?? range.from, "yyyy-MM-dd"))
        }}
      />
    </div>
  )
}
