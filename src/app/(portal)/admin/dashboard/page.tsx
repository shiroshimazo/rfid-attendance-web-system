import { Suspense } from "react"
import type { Metadata } from "next"
import { format, parseISO } from "date-fns"

import { DataErrorCard } from "@/components/DataErrorCard"
import { CampusStatusStrip } from "@/components/calendar/CampusStatusStrip"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getAdminDashboardData } from "@/features/attendance/Dashboard"

import { AttendanceBreakdownChart } from "./components/AttendanceBreakdownChart"
import { AttendanceDistributionChart } from "./components/AttendanceDistributionChart"
import { AttendanceTrendChart } from "./components/AttendanceTrendChart"
import { DashboardSkeleton } from "./components/DashboardSkeleton"
import { KpiCards } from "./components/KpiCards"
import { StudentAttendanceTable } from "./components/StudentAttendanceTable"

export const metadata: Metadata = {
  title: "Dashboard",
}

// Attendance changes with every RFID tap, so the page is never cached.
export const dynamic = "force-dynamic"

async function DashboardContent() {
  let data

  try {
    data = await getAdminDashboardData()
  } catch (error) {
    return (
      <DataErrorCard
        title="Dashboard data could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "Could not load attendance. Try again."
        }
      />
    )
  }

  const readableDate = format(parseISO(data.today), "EEEE, d MMMM yyyy")

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            School-wide RFID attendance for {readableDate}.
          </p>
        </div>
      </div>

      <CampusStatusStrip states={data.campusStates} />

      <h2 className="text-lg font-semibold">Daily RFID attendance</h2>
      <p className="text-sm text-muted-foreground">RFID taps record campus attendance. Teachers confirm subject attendance separately.</p>

      <KpiCards data={data} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 md:gap-6">
        <div className="lg:col-span-2">
          <AttendanceTrendChart
            trend={data.trend}
            hasHistory={data.hasAttendanceHistory}
          />
        </div>
        <AttendanceDistributionChart
          distribution={data.distribution}
          attendanceRate={data.kpis.attendanceRate}
        />
      </div>

      <AttendanceBreakdownChart
        byProgram={data.byProgram}
        byYearLevel={data.byYearLevel}
        bySection={data.bySection}
      />

      <StudentAttendanceTable students={data.students} today={readableDate} />
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-dashboard" />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  )
}
