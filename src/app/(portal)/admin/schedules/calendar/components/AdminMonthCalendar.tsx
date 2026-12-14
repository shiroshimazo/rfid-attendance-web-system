import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, startOfWeek } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { calendarDate, calendarDateKey, calendarLabels, type AdminCalendarQuery } from "@/features/calendar/AdminView"
import type { CalendarEntryRow } from "@/services/calendar/Query"

type CalendarProps = {
  query: AdminCalendarQuery
  days: Record<string, CalendarEntryRow[]>
  onSelect: (date: string) => void
}

function MonthHeader({ first, onSelect }: { first: Date; onSelect: CalendarProps["onSelect"] }) {
  const year = first.getFullYear()
  return <div className="flex min-h-18 items-center gap-1 px-2 sm:px-4">
    <Button variant="secondary" size="icon" className="size-11" aria-label="Previous month"
      disabled={year === 1 && first.getMonth() === 0} onClick={() => onSelect(calendarDateKey(addMonths(first, -1)))}>
      <ChevronLeft />
    </Button>
    <Button variant="secondary" size="icon" className="size-11" aria-label="Next month"
      disabled={year === 9998 && first.getMonth() === 11} onClick={() => onSelect(calendarDateKey(addMonths(first, 1)))}>
      <ChevronRight />
    </Button>
    <Select value={calendarDateKey(first)} onValueChange={onSelect}>
      <SelectTrigger aria-label="Calendar month" className="ml-2 border-0 px-2 text-base font-semibold shadow-none hover:bg-accent data-[size=default]:h-11 sm:text-lg dark:bg-transparent dark:hover:bg-accent">
        <SelectValue>{format(first, "MMMM yyyy")}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {Array.from({ length: 12 }, (_, index) => {
          const month = addMonths(first, index - first.getMonth())
          const date = calendarDateKey(month)
          return <SelectItem key={date} value={date} className="min-h-11 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground">
            {format(month, "MMMM yyyy")}
          </SelectItem>
        })}
      </SelectContent>
    </Select>
  </div>
}

const visibleEvents = 3

function DayEvents({ entries }: { entries: CalendarEntryRow[] }) {
  return <>
    {entries.slice(0, visibleEvents).map(entry => <span key={entry.id} title={entry.title}
      className="flex items-center gap-1.5 rounded-lg bg-muted px-1.5 py-1 text-xs sm:py-1.5">
      <span className="size-1.5 shrink-0 rounded-full bg-foreground" />
      <span className="hidden truncate sm:block">{entry.status !== "published" && `${calendarLabels[entry.status]} · `}{entry.title}</span>
    </span>)}
    {entries.length > visibleEvents && <span className="text-xs">+{entries.length - visibleEvents}</span>}
  </>
}

export function AdminMonthCalendar({ query, days, onSelect }: CalendarProps) {
  const first = calendarDate(`${query.month}-01`)
  const dates = eachDayOfInterval({ start: startOfWeek(first), end: endOfWeek(endOfMonth(first)) })
  return <Card className="min-w-0 gap-0 overflow-hidden py-0">
    <MonthHeader first={first} onSelect={onSelect} />
    <div className="grid grid-cols-7 [&>*:nth-child(7n)]:border-r-0">
      {dates.slice(0, 7).map(day => <span key={day.getDay()} className="border-t border-r py-2 text-center text-sm text-muted-foreground">{format(day, "EEE")}</span>)}
      {dates.map(day => {
        const date = calendarDateKey(day)
        const entries = days[date] ?? []
        const titles = entries.map(entry => `${entry.title}, ${calendarLabels[entry.status]}`).join("; ")
        return <button key={date} type="button" disabled={day.getFullYear() < 1 || day.getFullYear() > 9998}
          aria-label={`${format(day, "PPPP")}. ${entries.length} announcements. ${titles}`}
          aria-pressed={date === query.date} aria-current={date === query.today ? "date" : undefined}
          onClick={() => onSelect(date)}
          className="flex min-h-16 min-w-0 flex-col gap-1 border-t border-r p-1 text-left hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 sm:min-h-22 sm:p-2">
          <span className={`grid size-8 place-items-center rounded-full ${date === query.date ? "bg-foreground text-background" : day.getMonth() !== first.getMonth() ? "text-muted-foreground" : date === query.today ? "bg-accent font-semibold" : ""}`}>
            {day.getDate()}
          </span>
          <span className="flex w-full flex-col gap-1"><DayEvents entries={entries} /></span>
        </button>
      })}
    </div>
  </Card>
}
