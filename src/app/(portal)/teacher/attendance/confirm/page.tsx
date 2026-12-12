import type { Metadata } from "next"
import { Suspense } from "react"
import { requireRole } from "@/features/auth/Server"
import { LiveRefresh } from "@/components/LiveRefresh"
import { TeacherSubjectPanel } from "@/features/subject-attendance/ServerPanels"
import { parseISO } from "date-fns"
import { attendanceRangeError } from "@/features/attendance/Schema"
import { parseReportsRange, type ReportsSearchParams } from "@/features/reports/Range"
import ConfirmAttendanceLoading from "./loading"

export const metadata: Metadata = { title: "Confirm Attendance by Subject" }
export const dynamic = "force-dynamic"

export default async function ConfirmAttendancePage({ searchParams }: { searchParams: Promise<ReportsSearchParams> }) {
  await requireRole("teacher")
  const params = await searchParams
  const legacyDate = !params.from && !params.to ? params.date : undefined
  const range = parseReportsRange(legacyDate ? { from: legacyDate, to: legacyDate } : params)
  const rangeError = attendanceRangeError(parseISO(range.from), parseISO(range.to))
  return <Suspense fallback={<ConfirmAttendanceLoading />}>
    <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-teacher-confirm-attendance" />
      <h1 className="text-2xl font-semibold tracking-tight">Confirm Attendance by Subject</h1>
      {rangeError && <p role="alert">{rangeError}</p>}
      <TeacherSubjectPanel range={rangeError ? parseReportsRange({}) : range} automaticDate={!params.from && !params.to && !legacyDate} />
    </div>
  </Suspense>
}
