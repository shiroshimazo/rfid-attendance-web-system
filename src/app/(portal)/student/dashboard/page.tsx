import { Suspense } from "react"
import type { Metadata } from "next"
import { format, parseISO } from "date-fns"

import { LiveRefresh } from "@/components/live-refresh"
import { DashboardAnnouncements } from "@/components/calendar/dashboard-announcements"
import { getStudentDashboardData } from "@/features/attendance/student-dashboard"

import { DashboardSkeleton } from "./components/dashboard-skeleton"
import { KpiCards } from "./components/kpi-cards"
import { RfidStatusCard } from "./components/rfid-status-card"
import { SmsStatusCard } from "./components/sms-status-card"
import { StudentIdentityCard } from "./components/student-identity-card"
import { TodayAttendanceCard } from "./components/today-attendance-card"

export const metadata: Metadata = {
  title: "Student Dashboard",
}

// Attendance changes with every RFID tap, so the page is never cached.
export const dynamic = "force-dynamic"

async function DashboardContent() {
  const data = await getStudentDashboardData()
  const readableDate = format(parseISO(data.today), "EEEE, d MMMM yyyy")

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            Student Dashboard
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            {readableDate}
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Daily RFID attendance</h2>
        <p className="text-sm text-muted-foreground">Your teachers confirm attendance for each subject separately.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
        <TodayAttendanceCard attendance={data.attendance} />
        <RfidStatusCard rfid={data.rfid} />
        <SmsStatusCard sms={data.sms} />
      </div>

      <Suspense fallback={null}><DashboardAnnouncements /></Suspense>

      <StudentIdentityCard student={data.student} />

      <section className="space-y-4" aria-labelledby="attendance-totals">
        <h2 id="attendance-totals" className="text-lg font-semibold">All-time attendance totals</h2>
        <KpiCards kpis={data.kpis} />
      </section>
    </div>
  )
}

export default function StudentDashboardPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-student-dashboard" />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  )
}
