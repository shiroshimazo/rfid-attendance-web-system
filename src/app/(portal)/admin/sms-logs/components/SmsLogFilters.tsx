"use client"

import { format, parseISO } from "date-fns"
import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import type { DateRange } from "react-day-picker"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { Input } from "@/components/ui/Input"
import { smsLogPageUrl, smsSearchLimit, smsStatuses, smsStatusLabel, type SmsLogQuery } from "@/features/sms-logs/Query"

const searchDelayMs = 300

export function SmsLogFilters({ query }: { query: SmsLogQuery }) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const dates = useRef({ from: query.from, to: query.to })
  useEffect(() => () => clearTimeout(timer.current), [])

  function apply(range?: DateRange, selectedStatus?: string) {
    clearTimeout(timer.current)
    if (!form.current) return
    const fields = new FormData(form.current)
    const status = smsStatuses.find(value => value === (selectedStatus ?? fields.get("status"))) ?? "all"
    if (range?.from && range.to) {
      dates.current = { from: format(range.from, "yyyy-MM-dd"), to: format(range.to, "yyyy-MM-dd") }
    }
    router.replace(smsLogPageUrl({
      ...query,
      search: String(fields.get("search") ?? "").trim(),
      status,
      ...dates.current,
    }, 1), { scroll: false })
  }

  return <form ref={form} role="search" className="grid items-center gap-2 md:grid-cols-[minmax(13rem,20rem)_10rem_minmax(14rem,18rem)]"
    onSubmit={event => { event.preventDefault(); apply() }}>
    <Input name="search" type="search" aria-label="Search by student name or recipient number"
      placeholder="Search by name or number" maxLength={smsSearchLimit}
      defaultValue={query.search} className="h-11 min-w-0"
      onChange={() => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => apply(), searchDelayMs)
      }} />
    <Select name="status" defaultValue={query.status} onValueChange={value => apply(undefined, value)}>
      <SelectTrigger aria-label="SMS status" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All statuses</SelectItem>
        {smsStatuses.map(status => <SelectItem key={status} value={status}>{smsStatusLabel(status)}</SelectItem>)}
      </SelectContent>
    </Select>
    <DateRangePicker value={{ from: parseISO(query.from), to: parseISO(query.to) }}
      className="min-h-11" onApply={range => { if (range?.from && range.to) apply(range) }} />
  </form>
}
