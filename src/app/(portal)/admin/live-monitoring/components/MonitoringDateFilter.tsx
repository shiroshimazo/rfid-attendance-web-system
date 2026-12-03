"use client"

import { useMemo } from "react"
import { format, parseISO } from "date-fns"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { Label } from "@/components/ui/Label"
import { useIsMobile } from "@/hooks/UseIsMobile"
import { useMonitoringUpdate } from "./MonitoringUpdateProvider"

export function MonitoringDateFilter({ from, to }: { from: string; to: string }) {
  const update = useMonitoringUpdate()
  const isMobile = useIsMobile()
  const value = useMemo(() => ({ from: parseISO(from), to: parseISO(to) }), [from, to])
  if (!update) throw Error("Monitoring date filter requires MonitoringUpdateProvider")

  return (
    <div className="grid w-72 max-w-full grid-cols-1 gap-1">
      <Label htmlFor="monitoring-dates">Date range</Label>
      <DateRangePicker
        id="monitoring-dates"
        value={value}
        allowFuture
        numberOfMonths={isMobile ? 1 : 2}
        resetOnSelect
        showMobilePresets
        className="relative my-[7px] h-[30px] gap-[12px] py-0 after:absolute after:-inset-y-[7px] after:inset-x-0 [&>div]:min-w-0 [&>div]:gap-[12px] [&>div>div]:min-w-0 [&>div>div>span]:truncate"
        onApply={range => {
          if (range?.from) update.applyRange(format(range.from, "yyyy-MM-dd"), format(range.to ?? range.from, "yyyy-MM-dd"))
        }}
      />
    </div>
  )
}
