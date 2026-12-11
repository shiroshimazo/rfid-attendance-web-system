import { createServerSupabaseClient } from "@/services/supabase/Server"
import { fetchAllRows, fetchRowsForStudentIds } from "@/services/supabase/Pagination"
import { calendarDateSchema } from "@/features/calendar/Schema"
import { schoolDateKey } from "@/lib/SchoolTime"
import type { EffectiveCalendarDay, CalendarAttendanceMark } from "@/features/calendar/AttendanceState"

type ServerSupabaseClient = Awaited<ReturnType<typeof createServerSupabaseClient>>

/**
 * Day marks before today. When student ids are given, only those students'
 * marks are read; an empty list means no marks are needed at all.
 */
async function fetchAttendanceDayMarks(
  client: ServerSupabaseClient,
  fromDate: string,
  toDate: string,
  today: string,
  studentIds?: readonly number[],
) {
  if (fromDate >= today || studentIds?.length === 0) {
    return [] as CalendarAttendanceMark[]
  }

  const loadPage = (ids?: readonly number[]) => (start: number, end: number) => {
    const query = client
      .from("attendance_day_marks").select("student_id, attendance_date, status, campus, calendar_entry_id")
      .gte("attendance_date", fromDate).lte("attendance_date", toDate).lt("attendance_date", today)
    const scopedQuery = ids ? query.in("student_id", ids) : query

    return scopedQuery.order("attendance_date").order("student_id").range(start, end)
  }

  if (!studentIds) return fetchAllRows<CalendarAttendanceMark>(loadPage())

  return fetchRowsForStudentIds(studentIds, (ids) =>
    fetchAllRows<CalendarAttendanceMark>(loadPage(ids))
  )
}

/** Read-only, RLS-scoped inputs; failures propagate rather than becoming Normal days. */
export async function fetchCalendarAttendanceState(fromDate: string, toDate: string, now = new Date(), studentIds?: readonly number[]) {
  const from = calendarDateSchema.parse(fromDate), to = calendarDateSchema.parse(toDate)
  if (from > to) throw new Error("End date cannot be before start date.")
  const today = schoolDateKey(now)
  const client = await createServerSupabaseClient()
  const [effectiveDays, marks] = await Promise.all([
    to < today ? Promise.resolve([] as EffectiveCalendarDay[]) : fetchAllRows<EffectiveCalendarDay>((start, end) => client
      .from("calendar_attendance_days").select("entry_id, attendance_date, campus, attendance_impact")
      .gte("attendance_date", from > today ? from : today).lte("attendance_date", to)
      .order("attendance_date").order("campus").order("entry_id").range(start, end)),
    fetchAttendanceDayMarks(client, from, to, today, studentIds),
  ])
  return { today, effectiveDays, marks }
}
