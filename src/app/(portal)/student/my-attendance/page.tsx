import Link from "next/link"
import { unstable_rethrow } from "next/navigation"
import { Button } from "@/components/ui/button"
import { parseAttendancePanelQuery, attendanceStatusLabel, type AttendanceSearchParams } from "@/features/attendance/schema"
import { SubjectHistoryPanel } from "@/features/subject-attendance/server-panels"
import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/data-error-card"
import { LiveRefresh } from "@/components/live-refresh"
import { getStudentAttendanceData } from "@/features/attendance/student-attendance"

import { AttendanceHistoryTable } from "./components/attendance-history-table"
import { KpiCards } from "./components/kpi-cards"
import { PanelSkeleton } from "./components/panel-skeleton"
import { StatusChart } from "./components/status-chart"

export const metadata: Metadata = {
  title: "Attendance",
}

// Attendance changes with every RFID tap, so the page is never cached.
export const dynamic = "force-dynamic"

async function AttendanceContent({ status }: { status: string }) {
  let data

  try {
    data = await getStudentAttendanceData()
  } catch (error) {
    unstable_rethrow(error)
    return (
      <DataErrorCard
        title="Could not load attendance"
        message="Try again."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Campus attendance</h2>
        <p className="text-sm text-muted-foreground">All-time records. Teachers confirm subject attendance below.</p>
      </div>
      <KpiCards kpis={data.kpis} />
      <StatusChart kpis={data.kpis} />
      <div className="flex flex-wrap gap-2"><Button asChild variant="outline" size="sm"><Link href="/student/my-attendance?status=NoClasses">No classes ({data.kpis.noClasses})</Link></Button><Button asChild variant="outline" size="sm"><Link href="/student/my-attendance?status=OnlineManual">Online / manual ({data.kpis.onlineManual})</Link></Button></div>
      {status !== "all" ? (
        <p className="text-sm text-muted-foreground">
          {attendanceStatusLabel(status)}.{" "}
          <Link href="/student/my-attendance" className="text-primary underline underline-offset-4">Show all</Link>
        </p>
      ) : null}
      <AttendanceHistoryTable filtered={status !== "all"} rows={data.rows.filter((row) =>
        status === "all" || (status === "Attended"
          ? row.status === "Present" || row.status === "Late"
          : row.status === status)
      )} />
      <SubjectHistoryPanel />
    </div>
  )
}

export default async function StudentAttendancePage({ searchParams }: {
  searchParams: Promise<AttendanceSearchParams>
}) {
  const query = parseAttendancePanelQuery(await searchParams)
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-student-attendance" />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Attendance
          </h1>
        </div>
      </div>

      <Suspense key={query.status} fallback={<PanelSkeleton />}>
        <AttendanceContent status={query.status} />
      </Suspense>
    </div>
  )
}
