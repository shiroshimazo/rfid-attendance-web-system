"use client"

import { TableDateRangeFilter, TableFilterSelect, TableSearch } from "@/components/TableFilters"
import { format, parseISO } from "date-fns"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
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

  return <div role="search" className="flex flex-wrap items-start gap-x-4 gap-y-1">
    <TableSearch label="Search" placeholder="Actor, activity or record ID" value={filters.search}
      onValueChange={search => update({ search })} />
    <Select value={filters.entity} onValueChange={entity => update({ entity })}>
      <TableFilterSelect aria-label="Category"><SelectValue /></TableFilterSelect>
      <SelectContent>
        <SelectItem value="all">All categories</SelectItem>
        {logEntities.map(entity => <SelectItem key={entity} value={entity}>{logLabel(entity)}</SelectItem>)}
      </SelectContent>
    </Select>
    <Select value={filters.outcome} onValueChange={outcome => update({ outcome })}>
      <TableFilterSelect aria-label="Result"><SelectValue /></TableFilterSelect>
      <SelectContent>
        <SelectItem value="all">All results</SelectItem>
        {logOutcomes.map(outcome => <SelectItem key={outcome} value={outcome}>{logLabel(outcome)}</SelectItem>)}
      </SelectContent>
    </Select>
    <TableDateRangeFilter value={{ from: parseISO(filters.from), to: parseISO(filters.to) }}
      onApply={range => {
        if (range?.from && range.to) update({ from: format(range.from, "yyyy-MM-dd"), to: format(range.to, "yyyy-MM-dd") })
      }} />
  </div>
}
