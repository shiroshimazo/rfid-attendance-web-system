"use client"

import { TableFilterSelect, TableSearchInput } from "@/components/TableFilters"
import * as React from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { CalendarOff } from "lucide-react"
import { AdminMonthCalendar } from "./AdminMonthCalendar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs"
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/Table"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { PortalLink } from "@/components/PortalLink"
import { Label } from "@/components/ui/Label"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { TablePagination } from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { calendarDate, calendarDays, calendarLabels, parseAdminCalendarQuery } from "@/features/calendar/AdminView"
import { calendarStatuses } from "@/features/calendar/Schema"
import type { AdminCalendarPanel } from "@/features/calendar/Admin"
import { EntryFormDialog } from "./EntryFormDialog"
import { EntryActions } from "./EntryActions"
import type { CalendarEntryRow } from "@/services/calendar/Query"

const dateLabel = (date: string) => calendarDate(date).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })
const scope = (entry: CalendarEntryRow) => entry.campuses.join(", ") || "All campuses"

function MonthEvents({ entries, month }: { entries: CalendarEntryRow[]; month: string }) {
  const events = entries.filter(entry => entry.status === "published")
    .sort((a, b) => a.starts_on.localeCompare(b.starts_on) || (a.start_time ?? "").localeCompare(b.start_time ?? ""))

  return <Card className="min-w-0 gap-0 overflow-hidden py-0">
    <h2 className="flex min-h-18 items-center border-b px-5 text-lg font-semibold">Monthly events</h2>
    <div key={month} className="overflow-y-auto px-5 lg:h-0 lg:grow">
      {events.length ? <ul className="divide-y">
        {events.map(entry => <li key={entry.id} className="space-y-1 py-4 text-sm">
          <p className="text-xs text-muted-foreground">{dateLabel(entry.starts_on)}{entry.ends_on !== entry.starts_on && <> – {dateLabel(entry.ends_on)}</>}</p>
          <h3 className="font-medium wrap-anywhere">{entry.title}</h3>
          {entry.start_time && <p>{entry.start_time.slice(0, 5)} – {entry.end_time?.slice(0, 5)} PHT</p>}
          {entry.location && <p className="text-muted-foreground wrap-anywhere">{entry.location}</p>}
        </li>)}
      </ul> : <EmptyState icon={CalendarOff} title="No published events" description="Choose another month." />}
    </div>
  </Card>
}

function FilterSelect({ name, label, value, options, onChange }: { onChange: (value: string) => void; name: string; label: string; value: string; options: readonly string[] }) {
  return <div className="space-y-1.5"><Label htmlFor={`calendar-${name}`}>{label}</Label>
    <Select name={name} value={value} onValueChange={onChange}><TableFilterSelect id={`calendar-${name}`}><SelectValue /></TableFilterSelect>
      <SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{options.map(option => <SelectItem key={option} value={option}>{calendarLabels[option] ?? option}</SelectItem>)}</SelectContent>
    </Select>
  </div>
}

export function CalendarPanel({ panel }: { panel: AdminCalendarPanel }) {
  const { query, kpis } = panel
  const router = useRouter(), pathname = usePathname(), searchParams = useSearchParams()
  const [pending, startTransition] = React.useTransition()
  const [paramsText, setParamsText] = React.useOptimistic(searchParams.toString())
  const filters = new URLSearchParams(paramsText)
  const filterQuery = parseAdminCalendarQuery(Object.fromEntries(filters))
  const hasAnnouncementFilters = ["search", "status", "tag", "impact", "campus", "audience", "from", "to"].some(name => filters.has(name))
  const days = React.useMemo(() => calendarDays(panel.entries, query.month), [panel.entries, query.month])
  function navigationUrl(patch: Record<string, string | null>) {
    const params = new URLSearchParams(paramsText)
    for (const [key, value] of Object.entries(patch)) {
      if (!value || (value === "all" && key !== "search")) params.delete(key)
      else params.set(key, value)
    }
    return `${pathname}?${params}`
  }
  function navigate(patch: Record<string, string | null>) {
    const url = navigationUrl(patch)
    startTransition(() => {
      setParamsText(url.slice(url.indexOf("?") + 1))
      router.replace(url, { scroll: false })
    })
  }
  function selectDate(date: string) { navigate({ date, month: date.slice(0, 7), tab: "calendar" }) }
  function clearAnnouncementFilters() { navigate({ search: null, status: null, tag: null, impact: null, campus: null, audience: null, from: null, to: null, page: null }) }
  const summary = [
    ["Upcoming entries", kpis.upcoming, "Published announcements active within 30 days, including today."],
    ["No-class days", kpis.noClasses, "Dates this month with No classes on any campus."],
    ["Published this month", kpis.published, "Active announcements published this month."],
    ["Failed emails", kpis.failed, "Failed emails for all announcements."],
  ] as const
  return <div aria-busy={pending} className="flex min-w-0 flex-col gap-4 md:gap-6">
    <section aria-label="Calendar summary across all campuses" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summary.map(([label, value, description]) => <Card key={label} className="gap-3"><CardHeader><CardDescription>{label}</CardDescription><CardTitle className="text-3xl tabular-nums"><SlidingNumber value={value} /></CardTitle></CardHeader><CardFooter className="text-xs text-muted-foreground">{description}</CardFooter></Card>)}
    </section>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <EntryFormDialog date={query.date} today={query.today} campuses={panel.campuses} />
    </div>
    <Tabs value={query.tab} onValueChange={tab => navigate({ tab })}>
      <TabsList aria-label="Calendar views" className="h-auto flex-wrap">{[["calendar", "Calendar"], ["list", "All announcements"], ["deliveries", "Email deliveries"]].map(([tab, label]) => <TabsTrigger key={tab} value={tab} asChild><PortalLink href={navigationUrl({ tab })} onClick={event => event.preventDefault()}>{label}</PortalLink></TabsTrigger>)}</TabsList>
      <TabsContent value="calendar" className="mt-4">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,30%)]">
          <AdminMonthCalendar query={query} days={days} onSelect={selectDate} />
          <MonthEvents entries={panel.entries} month={query.month} />
        </div>
      </TabsContent>
      <TabsContent value="list" className="mt-4 space-y-4">
        <Card className="min-w-0"><CardHeader><CardTitle>All announcements</CardTitle><CardDescription><SlidingNumber value={panel.list.total} /> matching announcements.</CardDescription></CardHeader><CardContent className="space-y-4">
          <div role="search" aria-label="Announcement filters" className="flex flex-wrap items-end gap-x-4 gap-y-2 [&>div]:max-w-full">
            <div className="space-y-1"><Label htmlFor="calendar-search">Search titles</Label><TableSearchInput id="calendar-search" value={filters.get("search") ?? ""} onChange={event => navigate({ search: event.target.value, page: null })} maxLength={160} placeholder="Search announcements" /></div>
            <FilterSelect name="status" label="Status" value={filterQuery.status} onChange={value => navigate({ status: value, page: null })} options={calendarStatuses} />
          </div>
          {!panel.list.entries.length ? <>
            <EmptyState icon={CalendarOff} title="No matching announcements" description="Adjust filters or choose a wider date range." />
            {hasAnnouncementFilters ? <div className="flex justify-center"><Button variant="outline" onClick={clearAnnouncementFilters}>Clear filters</Button></div> : null}
          </> : <Table aria-label="All announcements" className="[&_[data-slot=table-cell-content]]:max-h-none [&_[data-slot=table-cell-content]]:overflow-visible"><TableHeader><TableRow>{["Title", "Tags", "Attendance", "Audience", "Dates", "Status", "Email status", "Actions"].map(label => <TableHead key={label} className={["Tags", "Attendance", "Audience", "Email status"].includes(label) ? "hidden sm:table-cell" : undefined}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>
            {panel.list.entries.map(entry => {
              const emailStatus = Object.entries(panel.deliveries[entry.id] ?? {}).filter(([, count]) => count > 0)
              return <TableRow key={entry.id}>
              <TableCell><Button variant="link" className="h-auto max-w-64 justify-start whitespace-normal px-0 text-left" onClick={() => selectDate(entry.starts_on)}>{entry.title}</Button>{entry.is_pinned && <Badge variant="outline" className="ml-2">Pinned</Badge>}<p className="mt-1 text-xs text-muted-foreground tabular-nums sm:hidden">{calendarLabels[entry.attendance_impact]} · {calendarLabels[entry.audience]} · {scope(entry)}{emailStatus.length ? <> · {emailStatus.map(([status, count]) => `${status}: ${count}`).join(" · ")}</> : null}</p></TableCell>
              <TableCell className="hidden sm:table-cell"><div className="flex max-w-48 flex-wrap gap-1">{entry.tags.map(tag => <Badge variant="secondary" key={tag}>{calendarLabels[tag] ?? tag}</Badge>)}</div></TableCell>
              <TableCell className="hidden sm:table-cell">{calendarLabels[entry.attendance_impact]}</TableCell>
              <TableCell className="hidden max-w-48 whitespace-normal sm:table-cell">{calendarLabels[entry.audience]}<span className="block text-xs text-muted-foreground">{scope(entry)}</span></TableCell>
              <TableCell className="tabular-nums">{dateLabel(entry.starts_on)}{entry.ends_on !== entry.starts_on && <><br />to {dateLabel(entry.ends_on)}</>}</TableCell>
              <TableCell><Badge variant={entry.status === "published" ? "default" : "outline"}>{calendarLabels[entry.status]}</Badge><span className="mt-1 block text-xs text-muted-foreground">{entry.published_at ? new Date(entry.published_at).toLocaleDateString("en-PH", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" }) : "Not published"}</span></TableCell>
              <TableCell className="hidden sm:table-cell">{panel.deliveries[entry.id] ? <div className="space-y-1">{emailStatus.map(([status, count]) => <div key={status} className="text-xs tabular-nums">{status}: <SlidingNumber value={count} /></div>)}</div> : "No deliveries"}</TableCell>
              <TableCell><EntryActions entry={entry} today={query.today} campuses={panel.campuses} /></TableCell>
            </TableRow>})}
          </TableBody></Table>}
        </CardContent><CardFooter className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm tabular-nums text-muted-foreground">Showing {(query.page - 1) * query.pageSize + 1}–{Math.min(query.page * query.pageSize, panel.list.total)} of {panel.list.total} announcements</p><TablePagination page={query.page} pageCount={Math.ceil(panel.list.total / query.pageSize)} onPageChange={page => navigate({ page: String(page) })} /></CardFooter></Card>
      </TabsContent>
    </Tabs>
  </div>
}
