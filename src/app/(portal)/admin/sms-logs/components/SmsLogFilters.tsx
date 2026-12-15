"use client"

import { TableDateRangeFilter, TableFilterSelect, TableSearchInput } from "@/components/TableFilters"
import { format, parseISO } from "date-fns"
import { LoaderCircle } from "lucide-react"
import { type ReactNode, useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import type { DateRange } from "react-day-picker"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { smsLogPageUrl, smsSearchLimit, smsStatuses, smsStatusLabel, type SmsLogQuery } from "@/features/sms-logs/Query"

const searchDelayMs = 300

export function SmsLogFilters({ query, children }: { query: SmsLogQuery; children: ReactNode }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isDebouncing, setIsDebouncing] = useState(false)
  const isLoading = isDebouncing || isPending
  const form = useRef<HTMLFormElement>(null)

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const dates = useRef({ from: query.from, to: query.to })
  useEffect(() => () => clearTimeout(timer.current), [])

  function apply(range?: DateRange, selectedStatus?: string) {
    clearTimeout(timer.current)
    setIsDebouncing(false)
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

  return <>
    <form ref={form} role="search" aria-busy={isLoading} className="flex flex-wrap items-start gap-x-4 gap-y-1"
      onSubmit={event => { event.preventDefault(); apply() }}>
      <TableSearchInput name="search" aria-label="Search by student name or recipient number"
        placeholder="Name or number" maxLength={smsSearchLimit}
        defaultValue={query.search}
        onChange={() => {
          setIsDebouncing(true)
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
    {isLoading ? (
      <div role="status" aria-label="Loading SMS logs" className="grid place-items-center rounded-lg border py-12">
        <LoaderCircle aria-hidden="true" className="my-3 size-6 motion-safe:animate-spin" />
      </div>
    ) : children}
  </>
}
