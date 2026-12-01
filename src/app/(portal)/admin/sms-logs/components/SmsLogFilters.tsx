"use client"

import { format, parseISO } from "date-fns"
import { useRef } from "react"
import { useRouter } from "next/navigation"
import type { DateRange } from "react-day-picker"
import { Button } from "@/components/ui/Button"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { Input } from "@/components/ui/Input"
import { smsLogPageUrl, smsSearchLimit, smsStatuses, smsStatusLabel, type SmsLogQuery } from "@/features/sms-logs/Query"

export function SmsLogFilters({ query }: { query: SmsLogQuery }) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)

  function apply(range?: DateRange) {
    if (!form.current) return
    const fields = new FormData(form.current)
    const status = smsStatuses.find(value => value === fields.get("status")) ?? "all"
    router.push(smsLogPageUrl({
      ...query,
      search: String(fields.get("search") ?? "").trim(),
      status,
      from: range?.from ? format(range.from, "yyyy-MM-dd") : query.from,
      to: range?.to ? format(range.to, "yyyy-MM-dd") : query.to,
    }, 1), { scroll: false })
  }

  return <form ref={form} role="search" className="flex flex-wrap items-center gap-2"
    onSubmit={event => { event.preventDefault(); apply() }}>
    <Input name="search" type="search" aria-label="Search by student name or recipient number"
      placeholder="Search by name or number" maxLength={smsSearchLimit}
      defaultValue={query.search} className="h-11 min-w-48 flex-1" />
    <Button type="submit" variant="outline" className="h-11">Search</Button>
    <select name="status" aria-label="SMS status" defaultValue={query.status} onChange={() => apply()}
      className="h-11 rounded-md border bg-background px-3 text-sm">
      <option value="all">All statuses</option>
      {smsStatuses.map(status => <option key={status} value={status}>{smsStatusLabel(status)}</option>)}
    </select>
    <DateRangePicker value={{ from: parseISO(query.from), to: parseISO(query.to) }}
      className="min-h-11" onApply={range => { if (range?.from && range.to) apply(range) }} />
  </form>
}
