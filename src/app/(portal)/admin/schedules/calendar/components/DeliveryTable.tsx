"use client"

import * as React from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { MailX } from "lucide-react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs"
import { Button } from "@/components/ui/Button"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { calendarDate, calendarDateKey } from "@/features/calendar/AdminView"
import { Label } from "@/components/ui/Label"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/Select"
import { Badge } from "@/components/ui/Badge"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/Card"
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/Table"
import { TablePagination } from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { SearchTagInput } from "@/components/SearchTagInput"
import { LiveRefresh } from "@/components/LiveRefresh"
import type { CalendarDeliveryPanel } from "@/features/calendar/Delivery"
import { calendarEmailTypes, calendarEmailStatuses } from "@/features/calendar/Schema"
import { DeliveryControl, DeliveryRetryMenu } from "./DeliveryControls"
import { PortalLink } from "@/components/PortalLink"

const timestamp = (value: string | null) => value ? new Date(value).toLocaleString("en-PH", { timeZone: "Asia/Manila" }) : "—"

export function DeliveryTable({ panel, today }: { panel: CalendarDeliveryPanel; today: string }) {
  const router = useRouter(), pathname = usePathname(), params = useSearchParams()
  const [search, setSearch] = React.useState(panel.filters.search ?? [])
  const searchKey = JSON.stringify(panel.filters.search ?? [])
  const [previousSearchKey, setPreviousSearchKey] = React.useState(searchKey)
  if (previousSearchKey !== searchKey) {
    setPreviousSearchKey(searchKey)
    setSearch(panel.filters.search ?? [])
  }
  const current = {
    type: panel.filters.type ?? "",
    status: panel.filters.status ?? "",
    from: panel.filters.from ?? "",
    to: panel.filters.to ?? "",
  }
  const { from, to } = current
  const range = React.useMemo(() => from || to ? {
    from: from ? calendarDate(from) : undefined,
    to: to ? calendarDate(to) : undefined,
  } : undefined, [from, to])
  function navigate(patch: Record<string, string | string[]>) {
    const next = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(patch)) {
      next.delete(key)
      if (Array.isArray(value)) value.forEach(item => { if (item) next.append(key, item) })
      else if (value) next.set(key, value)
    }
    router.replace(`${pathname}?${next}`, { scroll: false })
  }
  function applyFilters(patch: Partial<typeof current> = {}) {
    const value = (key: keyof typeof current) => (patch[key] ?? current[key]).trim()
    navigate({ search, entry: "", type: value("type"), status: value("status"), from: value("from"), to: value("to"), page: "1" })
  }
  function applySearch(next: string[]) {
    setSearch(next)
    navigate({ search: next, entry: "", ...current, page: "1" })
  }
  return <div className="min-w-0 space-y-4">
    <LiveRefresh channel="admin-calendar-deliveries" tables={["calendar_email_deliveries"]} />
    <Tabs value="deliveries" onValueChange={tab => router.replace(`${pathname}?tab=${tab}`, { scroll: false })}><TabsList aria-label="Calendar views" className="h-auto flex-wrap">{[["calendar", "Calendar"], ["list", "All announcements"], ["deliveries", "Email deliveries"]].map(([tab, label]) => <TabsTrigger key={tab} value={tab} asChild><PortalLink href={`${pathname}?tab=${tab}`} onClick={event => event.preventDefault()}>{label}</PortalLink></TabsTrigger>)}</TabsList><TabsContent value="deliveries" className="mt-4">
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Email deliveries</CardTitle>
        <CardDescription>Sent means the email provider accepted the message, not that it reached the inbox. Times use PHT.</CardDescription>
        <CardAction><div className="flex flex-wrap justify-end gap-2"><Button size="sm" variant="outline" onClick={() => router.refresh()}>Refresh</Button><DeliveryControl today={today} /></div></CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <div role="search" aria-label="Filter email deliveries" className="flex flex-wrap items-end gap-3">
          <div className="w-64 max-w-full space-y-1.5">
            <Label htmlFor="delivery-search">Search</Label>
            <SearchTagInput id="delivery-search" size="sm" label="Search email deliveries" value={search} onValueChange={applySearch} placeholder="ID, title, recipient, or role" leading={<HugeiconsIcon icon={Search01Icon} size={16} />} />
          </div>
          {([["type", "Type", calendarEmailTypes], ["status", "Status", calendarEmailStatuses]] as const).map(([name, label, options]) => (
            <div className="max-w-full space-y-1.5" key={name}>
              <Label htmlFor={`delivery-${name}`}>{label}</Label>
              <Select name={name} defaultValue={current[name] || "all"} onValueChange={value => applyFilters({ [name]: value === "all" ? "" : value })}>
                <SelectTrigger id={`delivery-${name}`} size="sm" className="min-w-28 max-w-full"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="all">All</SelectItem>{options.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
          <div className="max-w-full space-y-1.5">
            <Label htmlFor="delivery-dates">Dates</Label>
            <DateRangePicker id="delivery-dates" className="h-8 max-w-full" value={range} autoApply allowFuture numberOfMonths={1}
              onChange={dates => applyFilters({ from: dates?.from ? calendarDateKey(dates.from) : "", to: dates?.to ? calendarDateKey(dates.to) : "" })} />
          </div>
        </div>
        {panel.deliveries.length === 0 ? <EmptyState icon={MailX} title="No email deliveries" description="Clear the filters or choose more dates." /> : <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader><TableRow className="bg-muted/50">{["Entry", "Type", "Recipient", "Role", "Status", "Attempts", "Last attempt", "Sent time", "Retry"].map(label => <TableHead key={label} className="px-3">{label}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {panel.deliveries.map(row => <TableRow key={row.id}>
                <TableCell className="px-3"><span className="block min-w-32 max-w-56 whitespace-normal break-words">{row.calendar_entries?.title ?? "Announcement"}</span><span className="text-xs text-muted-foreground tabular-nums">#{row.calendar_entry_id}</span></TableCell>
                <TableCell className="px-3">{row.notification_type}</TableCell><TableCell className="px-3">{row.recipient_email}</TableCell><TableCell className="px-3">{row.recipient_role}</TableCell>
                <TableCell className="px-3"><Badge variant={row.status === "Failed" ? "destructive" : "secondary"} title={row.error_message ?? undefined}>{row.status}</Badge></TableCell><TableCell className="px-3 tabular-nums">{row.attempt_count}</TableCell><TableCell className="px-3">{timestamp(row.last_attempt_at)}</TableCell><TableCell className="px-3">{timestamp(row.sent_at)}</TableCell>
                <TableCell className="px-3">{row.status === "Failed" && row.retry_allowed ? <DeliveryRetryMenu id={row.id} batchId={row.batch_id} today={today} /> : "—"}</TableCell>
              </TableRow>)}
            </TableBody>
          </Table>
        </div>}
      </CardContent>
      {panel.deliveries.length > 0 && <CardFooter className="flex-wrap justify-between gap-3 border-t">
        <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">{panel.total} deliver{panel.total === 1 ? "y" : "ies"} · page {panel.page} of {panel.pageCount}</p>
        <TablePagination page={panel.page} pageCount={panel.pageCount} onPageChange={page => navigate({ page: String(page) })} />
      </CardFooter>}
    </Card>
    </TabsContent></Tabs>
  </div>
}
