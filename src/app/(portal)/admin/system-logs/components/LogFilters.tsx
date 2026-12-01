"use client"

import { format, parseISO } from "date-fns"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { SearchTagInput } from "@/components/SearchTagInput"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { logEntities, logLabel, logOutcomes, logPageUrl, type LogQuery } from "@/features/system-logs/Query"

export function LogFilters({ query }: { query: LogQuery }) {
  const router = useRouter()
  const latest = useRef(query)
  const [filters, setFilters] = useState(query)

  function update(change: Partial<LogQuery>) {
    latest.current = { ...latest.current, ...change }
    setFilters(latest.current)
    router.replace(logPageUrl(latest.current, 1), { scroll: false })
  }

  return <div role="search" className="grid items-center gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(13rem,20rem)_10rem_10rem_minmax(14rem,18rem)]">
    <SearchTagInput label="Search" placeholder="Actor, activity or record ID" showIcon={false}
      className="sm:max-w-80 [--control-height:2.75rem]!" value={filters.search}
      onValueChange={search => update({ search })} />
    <Select value={filters.entity} onValueChange={entity => update({ entity })}>
      <SelectTrigger aria-label="Category" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All categories</SelectItem>
        {logEntities.map(entity => <SelectItem key={entity} value={entity}>{logLabel(entity)}</SelectItem>)}
      </SelectContent>
    </Select>
    <Select value={filters.outcome} onValueChange={outcome => update({ outcome })}>
      <SelectTrigger aria-label="Result" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All results</SelectItem>
        {logOutcomes.map(outcome => <SelectItem key={outcome} value={outcome}>{logLabel(outcome)}</SelectItem>)}
      </SelectContent>
    </Select>
    <DateRangePicker className="min-h-11" value={{ from: parseISO(filters.from), to: parseISO(filters.to) }}
      onApply={range => {
        if (range?.from && range.to) update({ from: format(range.from, "yyyy-MM-dd"), to: format(range.to, "yyyy-MM-dd") })
      }} />
  </div>
}
