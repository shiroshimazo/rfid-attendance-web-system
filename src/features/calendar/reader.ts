import { requireRole } from "@/features/auth/Server"
import { parseAdminCalendarQuery, monthBounds, type CalendarSearchParams } from "@/features/calendar/AdminView"
import { fetchReaderCalendarEntries, fetchUpcomingCalendarEntries } from "@/services/calendar/Query"

export async function getReaderCalendarPanel(role: "teacher" | "student", params: CalendarSearchParams) {
  await requireRole(role)
  const { month, date, today } = parseAdminCalendarQuery(params)
  const bounds = monthBounds(month)
  const [entries, upcoming] = await Promise.all([
    fetchReaderCalendarEntries(bounds.start, bounds.end), fetchUpcomingCalendarEntries(),
  ])
  return { month, date, today, entries, upcoming }
}
export type ReaderCalendarPanel = Awaited<ReturnType<typeof getReaderCalendarPanel>>
