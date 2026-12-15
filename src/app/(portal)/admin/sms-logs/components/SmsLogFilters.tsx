"use client"

import { TableDateRangeFilter, TableFilterSelect, TableSearchInput } from "@/components/TableFilters"
import { format, parseISO } from "date-fns"
import { useEffect, useRef, useTransition } from "react"
import { useRouter } from "next/navigation"
import type { DateRange } from "react-day-picker"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { smsLogPageUrl, smsSearchLimit, smsStatuses, smsStatusLabel, type SmsLogQuery } from "@/features/sms-logs/Query"

const searchDelayMs = 300

export function SmsLogFilters({ query }: { query: SmsLogQuery }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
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
    const url = smsLogPageUrl({
      ...query,
      search: String(fields.get("search") ?? "").trim(),
      status,
      ...dates.current,
    }, 1)
    startTransition(() => router.replace(url, { scroll: false }))
  }

  return <form ref={form} role="search" className="flex flex-wrap items-start gap-x-4 gap-y-1"
    onSubmit={event => { event.preventDefault(); apply() }}>
    <TableSearchInput name="search" aria-busy={isPending} aria-label="Search by student name or recipient number"
      placeholder="Name or number" maxLength={smsSearchLimit}
      defaultValue={query.search}
      onChange={() => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => apply(), searchDelayMs)
      }} />
    <Select name="status" defaultValue={query.status} onValueChange={value => apply(undefined, value)}>
      <TableFilterSelect aria-label="SMS status" className="w-44"><SelectValue /></TableFilterSelect>
      <SelectContent>
        <SelectItem value="all">All statuses</SelectItem>
        {smsStatuses.map(status => <SelectItem key={status} value={status}>{smsStatusLabel(status)}</SelectItem>)}
      </SelectContent>
    </Select>
    <TableDateRangeFilter value={{ from: parseISO(query.from), to: parseISO(query.to) }} onApply={range => { if (range?.from && range.to) apply(range) }} />
  </form>
}
