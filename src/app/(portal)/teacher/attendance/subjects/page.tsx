import type { Metadata } from "next"
import { Suspense } from "react"
import { parseISO } from "date-fns"
import { requireRole } from "@/features/auth/Server"
import { attendanceRangeError } from "@/features/attendance/Schema"
import { parseReportsRange, type ReportsSearchParams } from "@/features/reports/Range"
import { LiveRefresh } from "@/components/LiveRefresh"
import { SubjectHistoryPanel } from "@/features/subject-attendance/ServerPanels"
import SubjectAttendanceLoading from "./loading"

export const metadata: Metadata = { title: "Subject Attendance" }
export const dynamic = "force-dynamic"

export default async function SubjectAttendancePage({ searchParams }: { searchParams: Promise<ReportsSearchParams> }) {
  await requireRole("teacher")
  // Default to the last 7 days (the preset picker's range) so the server
  // never loads unbounded history; oversized URL ranges fall back to it.
  const requestedRange = parseReportsRange(await searchParams)
  const range = attendanceRangeError(parseISO(requestedRange.from), parseISO(requestedRange.to))
    ? parseReportsRange({})
    : requestedRange
  return (
    <Suspense key={range.from + "/" + range.to} fallback={<SubjectAttendanceLoading />}>
      <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
        <LiveRefresh channel="live-teacher-subject-history" />
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Subject Attendance</h1>
          <p className="text-sm text-muted-foreground">Review confirmed subject attendance. Filter by date range, subject, or result.</p>
        </div>
        <SubjectHistoryPanel from={range.from} to={range.to} />
      </div>
    </Suspense>
  )
}
