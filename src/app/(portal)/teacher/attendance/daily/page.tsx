import { Suspense } from "react"
import type { Metadata } from "next"
import { format, parseISO } from "date-fns"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import {
  getTeacherAttendancePanelData,
  parseAttendancePanelQuery,
  type AttendancePanelQuery,
  type AttendanceSearchParams,
} from "@/features/attendance/TeacherAttendance"

import { AttendanceTable } from "../components/AttendanceTable"
import { FiltersBar } from "../components/FiltersBar"
import { KpiCards } from "../components/KpiCards"
import DailyAttendanceLoading from "./loading"

export const metadata: Metadata = {
  title: "Daily RFID Attendance",
}

export const dynamic = "force-dynamic"

function readableDateOf(date: string) {
  return format(parseISO(date), "EEEE, d MMMM yyyy")
}

async function AttendanceContent({ query }: { query: AttendancePanelQuery }) {
  let data

  try {
    data = await getTeacherAttendancePanelData(query)
  } catch (error) {
    return (
      <DataErrorCard
        title="Attendance records could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while reading attendance records."
        }
      />
    )
  }

  const readableDate = readableDateOf(data.date)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <h2 className="text-lg font-semibold">Campus tap summary</h2>
      <KpiCards kpis={data.kpis} readableDate={readableDate} />
      <AttendanceTable
        filters={<FiltersBar query={data.query} options={data.options} />}
        rows={data.rows}
        readableDate={readableDate}
        hasStudents={data.hasStudents}
      />
    </div>
  )
}

export default async function TeacherAttendancePage({
  searchParams,
}: {
  searchParams: Promise<AttendanceSearchParams>
}) {
  const query = parseAttendancePanelQuery(await searchParams)
  const suspenseKey = [
    query.date,
    query.status,
    query.programId ?? "",
    query.yearLevel ?? "",
    query.section ?? "",
    query.search.join(","),
  ].join("|")

  return (
    <Suspense key={suspenseKey} fallback={<DailyAttendanceLoading />}>
      <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
        <LiveRefresh channel="live-teacher-attendance" />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-balance">
              Daily RFID Attendance
            </h1>
            <p className="text-sm text-muted-foreground text-pretty">
              Campus RFID attendance for{" "}
              {readableDateOf(query.date)}. Confirm subject attendance separately.
            </p>
          </div>
        </div>

        <AttendanceContent query={query} />
      </div>
    </Suspense>
  )
}
