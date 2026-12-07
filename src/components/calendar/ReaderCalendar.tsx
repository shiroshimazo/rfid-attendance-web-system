"use client"

import * as React from "react"
import { subDays } from "date-fns"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { CalendarDays, CalendarOff } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { DatePicker } from "@/components/ui/DatePicker"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { Skeleton } from "@/components/ui/Skeleton"
import { EmptyState } from "@/components/EmptyState"
import { MonthCalendar } from "@/components/calendar/MonthCalendar"
import { CalendarAnnouncementsSkeleton } from "./StudentCalendarSkeleton"
import { calendarDate, calendarDateKey, calendarDays, calendarLabels, monthBounds } from "@/features/calendar/AdminView"
import type { ReaderCalendarPanel } from "@/features/calendar/Reader"
import type { CalendarEntryRow } from "@/services/calendar/Query"

const dateLabel = (date: string) => calendarDate(date).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })

function Announcement({ entry, selectedDate, onSelect, studentView = false }: { entry: CalendarEntryRow; selectedDate?: string; onSelect?: () => void; studentView?: boolean }) {
  return <article className="space-y-2 break-words rounded-lg border p-4">
    <div className="flex flex-wrap items-start justify-between gap-2">
      {onSelect ? <Button variant="link" className="h-auto min-w-0 max-w-full whitespace-normal px-0 text-left" onClick={onSelect}>{entry.title}</Button> : <h3 className="min-w-0 font-medium">{entry.title}</h3>}
      <Badge variant={entry.status === "cancelled" ? "outline" : "secondary"}>{calendarLabels[entry.status]}</Badge>
    </div>
    <div className="flex flex-wrap gap-1">{entry.is_pinned && <Badge variant="outline">Pinned</Badge>}{entry.tags.map(tag => <Badge variant="secondary" key={tag}>{calendarLabels[tag] ?? tag}</Badge>)}</div>
    <p className="text-sm">Campus: {entry.campuses.join(", ") || "All campuses"}</p>
    <p className="text-sm tabular-nums">{dateLabel(entry.starts_on)}{entry.ends_on !== entry.starts_on && ` – ${dateLabel(entry.ends_on)}`}{entry.start_time ? ` · ${entry.start_time.slice(0, 5)} – ${entry.end_time?.slice(0, 5)} PHT` : " · All day"}</p>
    <p className="text-sm">Attendance: {calendarLabels[entry.attendance_impact]}</p>
    {entry.status === "cancelled" ? <p className="text-sm text-muted-foreground">{studentView ? "Cancelled. No effect on current or future attendance." : "This announcement is cancelled. It does not apply to today or future attendance."}</p> : entry.attendance_impact === "no_classes" ? <p className="text-sm">{studentView ? "No tap needed on these dates." : <>{selectedDate && selectedDate >= entry.starts_on && selectedDate <= entry.ends_on ? "No classes on this date." : "No classes during these dates."} RFID taps are not expected.</>}</p> : entry.attendance_impact === "online_manual" ? <p className="text-sm">{studentView ? "Check Subject Attendance for confirmation." : "Online class. Attendance is confirmed in Subject Attendance."}</p> : null}
    {entry.location && <p className="text-sm">Location: {entry.location}</p>}
    {entry.reason && <p className="whitespace-pre-wrap text-sm">Reason: {entry.reason}</p>}
    {entry.description && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{entry.description}</p>}
  </article>
}

export function ReaderCalendar({ panel, studentView = false }: { panel: ReaderCalendarPanel; studentView?: boolean }) {
  const router = useRouter(), pathname = usePathname(), searchParams = useSearchParams()
  const [pending, startTransition] = React.useTransition()
  const [selectedDate, setSelectedDate] = React.useOptimistic(panel.date)
  const days = React.useMemo(() => calendarDays(panel.entries, panel.month), [panel.entries, panel.month])
  function navigate(month: string, date: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("month", month); params.set("date", date)
    startTransition(() => {
      if (studentView) setSelectedDate(date)
      router.replace(`${pathname}?${params}`, { scroll: false })
    })
  }
  function selectDate(date: string) { navigate(date.slice(0, 7), date) }
  const isDateLoading = studentView && pending
  const selectedEntries = days[panel.date] ?? []
  return <div aria-busy={!studentView && pending} className="min-w-0 space-y-4 md:space-y-6">
    {studentView ? (
      <div className="space-y-2">
        <Label htmlFor="reader-calendar-date">Selected date</Label>
        <DatePicker id="reader-calendar-date" value={selectedDate} min="0001-01-01" max="9998-12-31"
          clearable={false} className="h-11 w-48"
          presets={[
            { label: "Today", value: panel.today },
            { label: "Yesterday", value: calendarDateKey(subDays(calendarDate(panel.today), 1)) },
          ]}
          onChange={selectDate}
        />
      </div>
    ) : (
      <div className="flex flex-wrap items-end gap-3"><div className="space-y-2"><Label htmlFor="reader-calendar-month">Month</Label><Input id="reader-calendar-month" type="month" min="0001-01" max="9998-12" value={panel.month} onChange={event => { if (/^\d{4}-\d{2}$/.test(event.target.value)) navigate(event.target.value, `${event.target.value}-01`) }} /></div><Button variant="outline" disabled={pending} onClick={() => selectDate(panel.today)}>Today</Button></div>
    )}
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <Card className="min-w-0"><CardHeader><CardTitle>{calendarDate(`${panel.month}-01`).toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</CardTitle><CardDescription>{studentView ? "Select a date for announcements." : "Choose a date to view announcements for your campus and audience."}</CardDescription></CardHeader><CardContent className="space-y-4">
        <div className="hidden sm:block"><MonthCalendar days={days} month={panel.month} date={panel.date} today={panel.today} onSelect={selectDate} onMonthChange={navigate} /></div>
        <div className="space-y-3 sm:hidden">
          {!studentView && <><Label htmlFor="reader-calendar-date">Selected date</Label><Input id="reader-calendar-date" type="date" min={`${panel.month}-01`} max={monthBounds(panel.month).end} value={panel.date} onChange={event => { if (event.target.value) selectDate(event.target.value) }} /></>}
          {Object.entries(days).sort(([a], [b]) => a.localeCompare(b)).map(([date, entries]) => <section key={date} className="space-y-2 rounded-lg border p-3"><Button variant="link" className="h-auto px-0" onClick={() => selectDate(date)} aria-pressed={date === panel.date}>{dateLabel(date)}</Button><ul className="space-y-2 text-sm">{entries.map(entry => <li key={entry.id} className="break-words"><span className="font-medium">{entry.title}</span> · {calendarLabels[entry.status]} · {calendarLabels[entry.attendance_impact]}<span className="block text-muted-foreground">Campus: {entry.campuses.join(", ") || "All campuses"}</span></li>)}</ul></section>)}
        </div>
        {!panel.entries.length && <EmptyState icon={CalendarOff} title="No announcements this month" description={studentView ? "Try another month." : "Choose another month to browse school announcements."} />}
        <p className="text-xs text-muted-foreground">Green: normal event. Red: no classes. Blue: online / manual. Grey: cancelled.{!studentView && " Each date includes announcement titles and status labels."}</p>
      </CardContent></Card>
      <Card className="min-w-0"><CardHeader><CardTitle>{dateLabel(selectedDate)}</CardTitle>{isDateLoading ? <Skeleton aria-hidden="true" className="my-1 h-3 w-32 motion-reduce:animate-none" /> : <CardDescription>{selectedEntries.length} announcements</CardDescription>}</CardHeader><CardContent className="space-y-3">
        {isDateLoading ? (
          <div role="status" aria-label="Loading announcements">
            <span className="sr-only">Loading announcements</span>
            <CalendarAnnouncementsSkeleton />
          </div>
        ) : selectedEntries.length ? selectedEntries.map(entry => <Announcement key={entry.id} entry={entry} selectedDate={panel.date} studentView={studentView} />) : <EmptyState icon={CalendarDays} title={studentView ? "No announcements" : "No announcements on this date"} description={studentView ? "Try another date." : "Select another day to see its details."} />}
      </CardContent></Card>
    </div>
    <Card className="min-w-0"><CardHeader><CardTitle>{studentView ? "Upcoming" : "Upcoming announcements"}</CardTitle><CardDescription>{studentView ? "Next 30 days, including today. Up to 50 announcements." : "Today and the next 29 days, including ongoing announcements. Up to 50 published announcements."}</CardDescription></CardHeader><CardContent className="grid gap-3 lg:grid-cols-2">
      {panel.upcoming.length ? panel.upcoming.map(entry => <Announcement key={entry.id} entry={entry} studentView={studentView} onSelect={() => selectDate(entry.starts_on < panel.today ? panel.today : entry.starts_on)} />) : <p className="text-sm text-muted-foreground">No upcoming announcements.</p>}
    </CardContent></Card>
  </div>
}
