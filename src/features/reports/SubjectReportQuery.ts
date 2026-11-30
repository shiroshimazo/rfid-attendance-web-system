import { queryOptions } from "@tanstack/react-query"
import { createBrowserSupabaseClient } from "@/services/supabase/Client"
import { fetchAllRows } from "@/services/supabase/Pagination"
import type { SubjectSession } from "./SubjectBreakdown"
import type { ReportsRange } from "./Range"

type SessionCounts = SubjectSession & { id: number; present: number; late: number; absent: number }

export function subjectReportQuery({ from, to }: ReportsRange) {
  return queryOptions({
    queryKey: ["subject-report", from, to],
    staleTime: 45_000,
    queryFn: () => {
      const client = createBrowserSupabaseClient()
      return fetchAllRows<SessionCounts>((start, end) => client.from("report_subject_sessions")
        .select("id,schedule_id,attendance_date,time_start,time_end,course_code,course_name,teacher_name,program_code,year_level,section,campus,present,late,absent")
        .gte("attendance_date", from).lte("attendance_date", to)
        .order("attendance_date", { ascending: false }).order("time_start").order("course_code").order("id", { ascending: false })
        .range(start, end).returns<SessionCounts[]>())
    },
  })
}
