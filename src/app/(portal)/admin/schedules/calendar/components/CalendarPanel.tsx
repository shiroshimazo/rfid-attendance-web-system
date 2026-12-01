"use client"

import * as React from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { CalendarDays, CalendarOff } from "lucide-react"
import { MonthCalendar } from "@/components/calendar/MonthCalendar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs"
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/Table"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { DatePicker } from "@/components/ui/DatePicker"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { PortalLink } from "@/components/PortalLink"
import { Label } from "@/components/ui/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { TablePagination } from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { calendarDate, calendarDateKey, calendarDays, calendarLabels, parseAdminCalendarQuery } from "@/features/calendar/AdminView"
import { calendarTags, calendarStatuses, calendarAudiences, calendarAttendanceImpacts } from "@/features/calendar/Schema"
import type { AdminCalendarPanel } from "@/features/calendar/Admin"
import { EntryFormDialog } from "./EntryFormDialog"
import { EntryActions } from "./EntryActions"
import type { CalendarEntryRow } from "@/services/calendar/Query"

const dateLabel = (date: string) => calendarDate(date).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })
const scope = (entry: CalendarEntryRow) => entry.campuses.join(", ") || "All campuses"

function EntryDetails({ entry, today, campuses }: { entry: CalendarEntryRow; today: string; campuses: string[] }) {
  return <TableRow>
    <TableCell className="min-w-64 max-w-96 whitespace-normal align-top">
      <h3 className="break-words font-medium">{entry.title}</h3>
      <div className="mt-2 flex flex-wrap gap-1">{entry.tags.map(tag => <Badge variant="secondary" key={tag}>{calendarLabels[tag] ?? tag}</Badge>)}</div>
      {entry.reason && <p className="mt-2 whitespace-pre-wrap break-words"><span className="font-medium">Reason: </span>{entry.reason}</p>}
      {entry.description && <p className="mt-2 whitespace-pre-wrap break-words text-muted-foreground">{entry.description}</p>}
    </TableCell>
    <TableCell className="align-top"><Badge variant={entry.status === "published" ? "default" : "outline"}>{calendarLabels[entry.status]}</Badge></TableCell>
    <TableCell className="align-top">{calendarLabels[entry.attendance_impact]}</TableCell>
    <TableCell className="min-w-36 max-w-48 whitespace-normal align-top">{scope(entry)}</TableCell>
    <TableCell className="align-top">{calendarLabels[entry.audience]}</TableCell>
    <TableCell className="align-top">{dateLabel(entry.starts_on)}{entry.ends_on !== entry.starts_on && <><br />to {dateLabel(entry.ends_on)}</>}</TableCell>
    <TableCell className="align-top">{entry.start_time ? `${entry.start_time.slice(0, 5)} to ${entry.end_time?.slice(0, 5)} PHT` : "All day"}</TableCell>
    <TableCell className="min-w-32 max-w-48 whitespace-normal break-words align-top">{entry.location || "Not specified"}</TableCell>
    <TableCell className="align-top"><EntryActions entry={entry} today={today} campuses={campuses} /></TableCell>
  </TableRow>
}

function FilterSelect({ name, label, value, options, onChange }: { onChange: (value: string) => void; name: string; label: string; value: string; options: readonly string[] }) {
  return <div className="space-y-1.5"><Label htmlFor={`calendar-${name}`}>{label}</Label>
    <Select name={name} value={value} onValueChange={onChange}><SelectTrigger size="sm" id={`calendar-${name}`} className="max-w-full"><SelectValue /></SelectTrigger>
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
  const { from, to } = filterQuery
  const range = React.useMemo(() => from || to ? { from: from ? calendarDate(from) : undefined, to: to ? calendarDate(to) : undefined } : undefined, [from, to])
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
      <div className="space-y-1.5"><Label htmlFor="calendar-month">Calendar month</Label><DatePicker id="calendar-month" value={`${query.month}-01`} displayFormat="MMMM yyyy" min="0001-01-01" max="9998-12-31" clearable={false} captionLayout="dropdown-months" className="h-9 w-48" onChange={value => { const month = value.slice(0, 7); navigate({ month, date: `${month}-01` }) }} /></div>
    </div>
    <Tabs value={query.tab} onValueChange={tab => navigate({ tab })}>
      <TabsList aria-label="Calendar views" className="h-auto flex-wrap">{[["calendar", "Calendar"], ["list", "All announcements"], ["deliveries", "Email deliveries"]].map(([tab, label]) => <TabsTrigger key={tab} value={tab} asChild><PortalLink href={navigationUrl({ tab })} onClick={event => event.preventDefault()}>{label}</PortalLink></TabsTrigger>)}</TabsList>
      <TabsContent value="calendar" className="mt-4">
        <div className="grid min-w-0 gap-4">
          <Card className="min-w-0"><CardHeader><CardTitle>{calendarDate(`${query.month}-01`).toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</CardTitle><CardDescription>Choose a date to view all campuses.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="hidden max-w-sm sm:block [&_td]:aspect-auto [&_button[data-day]]:h-11 [&_button[data-day]]:min-w-11"><MonthCalendar days={days} month={query.month} date={query.date} today={query.today} onSelect={selectDate} onMonthChange={(month, date) => navigate({ month, date })} /></div>
              <div className="space-y-3 sm:hidden">
                <Label htmlFor="calendar-date">Selected date</Label><Input id="calendar-date" type="date" value={query.date} onChange={event => { if (event.target.value) selectDate(event.target.value) }} />
                {Object.entries(days).sort(([a], [b]) => a.localeCompare(b)).map(([date, entries]) => <div key={date} className="rounded-lg border p-3"><Button variant="link" className="h-auto px-0" onClick={() => selectDate(date)} aria-pressed={date === query.date}>{dateLabel(date)}</Button><ul className="space-y-1 text-sm">{entries.map(entry => <li className="break-words" key={entry.id}>{entry.title} <span className="text-muted-foreground">· {calendarLabels[entry.status]}</span></li>)}</ul></div>)}
              </div>
              {!panel.entries.length && <EmptyState icon={CalendarOff} title="No announcements this month" description="Choose another month to browse school announcements." />}
              <p className="text-xs text-muted-foreground">Dots: green = normal, red = No classes, blue = Online / manual, outlined = draft, grey = cancelled.</p>
            </CardContent>
          </Card>
          <Card className="min-w-0"><CardHeader><CardTitle>{dateLabel(query.date)}</CardTitle><CardDescription><SlidingNumber value={(days[query.date] ?? []).length} /> announcements · All campuses</CardDescription></CardHeader><CardContent className="space-y-3">
            {(days[query.date] ?? []).length ? <Table aria-label={`Announcements for ${dateLabel(query.date)}`}>
              <TableHeader><TableRow>{["Announcement", "Status", "Attendance", "Campus", "Audience", "Dates", "Time", "Location", "Actions"].map(label => <TableHead key={label} scope="col">{label}</TableHead>)}</TableRow></TableHeader>
              <TableBody>{days[query.date].map(entry => <EntryDetails key={entry.id} entry={entry} today={query.today} campuses={panel.campuses} />)}</TableBody>
            </Table> : <EmptyState icon={CalendarDays} title="No announcements on this date" description="Choose another date." />}
          </CardContent></Card>
        </div>
      </TabsContent>
      <TabsContent value="list" className="mt-4 space-y-4">
        <Card className="min-w-0"><CardHeader><CardTitle>All announcements</CardTitle><CardDescription><SlidingNumber value={panel.list.total} /> matching announcements. Campus filters include announcements for all campuses.</CardDescription></CardHeader><CardContent className="space-y-4">
          <div role="search" aria-label="Announcement filters" className="flex flex-wrap items-end gap-3 [&>div]:max-w-full">
            <div className="w-52 space-y-1.5"><Label htmlFor="calendar-search">Search titles</Label><Input id="calendar-search" className="h-8" value={filters.get("search") ?? ""} onChange={event => navigate({ search: event.target.value, page: null })} maxLength={160} placeholder="Search announcements" /></div>
            <FilterSelect name="status" label="Status" value={filterQuery.status} onChange={value => navigate({ status: value, page: null })} options={calendarStatuses} />
            <FilterSelect name="tag" label="Tags" value={filterQuery.tag} onChange={value => navigate({ tag: value, page: null })} options={calendarTags} />
            <FilterSelect name="impact" label="Attendance" value={filterQuery.impact} onChange={value => navigate({ impact: value, page: null })} options={calendarAttendanceImpacts} />
            <FilterSelect name="campus" label="Campuses" value={filterQuery.campus} onChange={value => navigate({ campus: value, page: null })} options={[...new Set([...panel.campuses, ...(filterQuery.campus !== "all" ? [filterQuery.campus] : [])])]} />
            <FilterSelect name="audience" label="Audiences" value={filterQuery.audience} onChange={value => navigate({ audience: value, page: null })} options={calendarAudiences} />
            <div className="space-y-1.5">
              <Label htmlFor="announcement-dates">Dates</Label>
              <DateRangePicker id="announcement-dates" className="h-8 max-w-full" value={range} allowFuture autoApply numberOfMonths={1}
                onChange={dates => navigate({ from: dates?.from ? calendarDateKey(dates.from) : null, to: dates?.to ? calendarDateKey(dates.to) : null, page: null })} />
            </div>
          </div>
          {!panel.list.entries.length ? <EmptyState icon={CalendarOff} title="No matching announcements" description="Adjust filters or choose a wider date range." /> : <Table><TableHeader><TableRow>{["Title", "Tags", "Attendance", "Audience", "Campuses", "Dates", "Status", "Published", "Email status", "Actions"].map(label => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>
            {panel.list.entries.map(entry => <TableRow key={entry.id}>
              <TableCell><Button variant="link" className="h-auto max-w-64 justify-start whitespace-normal px-0 text-left" onClick={() => selectDate(entry.starts_on)}>{entry.title}</Button>{entry.is_pinned && <Badge variant="outline" className="ml-2">Pinned</Badge>}</TableCell>
              <TableCell><div className="flex max-w-48 flex-wrap gap-1">{entry.tags.map(tag => <Badge variant="secondary" key={tag}>{calendarLabels[tag] ?? tag}</Badge>)}</div></TableCell>
              <TableCell>{calendarLabels[entry.attendance_impact]}</TableCell><TableCell>{calendarLabels[entry.audience]}</TableCell><TableCell className="max-w-48 whitespace-normal">{scope(entry)}</TableCell>
              <TableCell className="tabular-nums">{dateLabel(entry.starts_on)}{entry.ends_on !== entry.starts_on && <><br />to {dateLabel(entry.ends_on)}</>}</TableCell><TableCell><Badge variant={entry.status === "published" ? "default" : "outline"}>{calendarLabels[entry.status]}</Badge></TableCell>
              <TableCell>{entry.published_at ? new Date(entry.published_at).toLocaleDateString("en-PH", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" }) : "Not published"}</TableCell>
              <TableCell>{panel.deliveries[entry.id] ? <div className="space-y-1">{Object.entries(panel.deliveries[entry.id]).filter(([, count]) => count > 0).map(([status, count]) => <div key={status} className="text-xs tabular-nums">{status}: <SlidingNumber value={count} /></div>)}</div> : "No deliveries"}</TableCell>
              <TableCell><EntryActions entry={entry} today={query.today} campuses={panel.campuses} /></TableCell>
            </TableRow>)}
          </TableBody></Table>}
        </CardContent><CardFooter className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm tabular-nums text-muted-foreground">Page {query.page} of {Math.max(1, Math.ceil(panel.list.total / query.pageSize))}</p><TablePagination page={query.page} pageCount={Math.ceil(panel.list.total / query.pageSize)} onPageChange={page => navigate({ page: String(page) })} /></CardFooter></Card>
      </TabsContent>
    </Tabs>
  </div>
}
