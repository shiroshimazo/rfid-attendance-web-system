import { unstable_rethrow } from "next/navigation"
import { parseAttendancePanelQuery, type AttendanceSearchParams } from "@/features/attendance/Schema"
import { SubjectHistoryPanel } from "@/features/subject-attendance/ServerPanels"
import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getStudentAttendanceData } from "@/features/attendance/StudentAttendance"

import { AttendanceHistoryTable } from "./components/AttendanceHistoryTable"
import { KpiCards } from "./components/KpiCards"
import { PanelSkeleton } from "./components/PanelSkeleton"
import { StatusChart } from "./components/StatusChart"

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
      <AttendanceHistoryTable rows={data.rows} initialStatus={status} />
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
