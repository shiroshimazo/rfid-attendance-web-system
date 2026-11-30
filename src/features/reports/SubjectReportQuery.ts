import { queryOptions } from "@tanstack/react-query"
import { createBrowserSupabaseClient } from "@/services/supabase/Client"
import { fetchAllRows } from "@/services/supabase/Pagination"
import { subjectBreakdown, type SubjectReportRow } from "./SubjectBreakdown"
import type { ReportsRange } from "./Range"

export function subjectReportQuery({ from, to }: ReportsRange) {
  return queryOptions({
    queryKey: ["subject-report", from, to],
    staleTime: 45_000,
    queryFn: async () => {
      const client = createBrowserSupabaseClient()
      const rows = await fetchAllRows<SubjectReportRow>((start, end) => client.from("subject_attendance")
        .select("schedule_id,attendance_date,time_start,time_end,course_code,course_name,teacher_name,program_code,year_level,section,campus,attendance_status")
        .gte("attendance_date", from).lte("attendance_date", to)
        .order("attendance_date", { ascending: false }).order("time_start").order("course_code").order("id", { ascending: false })
        .range(start, end).returns<SubjectReportRow[]>())
      return subjectBreakdown(rows)
    },
  })
}
