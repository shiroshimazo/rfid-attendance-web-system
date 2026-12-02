import { SubjectHistoryPanel } from "@/features/subject-attendance/ServerPanels"
import { Suspense } from "react"
import type { Metadata } from "next"
import { format, parseISO } from "date-fns"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import {
  getAttendancePanelData,
  parseAttendancePanelQuery,
  type AttendancePanelQuery,
  type AttendanceSearchParams,
} from "@/features/attendance/Panel"

import { AttendanceTable } from "./components/AttendanceTable"
import { FiltersBar } from "./components/FiltersBar"
import { KpiCards } from "./components/KpiCards"
import { PanelSkeleton } from "./components/PanelSkeleton"

export const metadata: Metadata = {
  title: "Attendance",
}

export const dynamic = "force-dynamic"

function readableDateOf(date: string) {
  return format(parseISO(date), "EEEE, d MMMM yyyy")
}

async function AttendanceContent({ query }: { query: AttendancePanelQuery }) {
  let data

  try {
    data = await getAttendancePanelData(query)
  } catch (error) {
    return (
      <DataErrorCard
        title="Attendance records could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "Could not load attendance records. Try again."
        }
      />
    )
  }

  const readableDate = readableDateOf(data.date)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <KpiCards kpis={data.kpis} readableDate={readableDate} />
      <AttendanceTable
        rows={data.rows}
        readableDate={query.fromDate && query.fromDate !== data.date ? `${readableDateOf(query.fromDate)} ? ${readableDate}` : readableDate}
        hasStudents={data.hasStudents}
      >
        <FiltersBar query={data.query} options={data.options} />
      </AttendanceTable>
    </div>
  )
}

export default async function AdminAttendancePage({
  searchParams,
}: {
  searchParams: Promise<AttendanceSearchParams>
}) {
  const params = await searchParams
  const query = parseAttendancePanelQuery(params)
  const start = parseAttendancePanelQuery({ date: params.recordsFrom ?? query.date }).date
  query.fromDate = start <= query.date ? start : query.date
  const from = parseAttendancePanelQuery({ date: params.subjectFrom ?? query.date }).date
  const to = parseAttendancePanelQuery({ date: params.subjectTo ?? from }).date
  const suspenseKey = [
    query.date,
    query.fromDate,
    query.status,
    query.programId ?? "",
    query.yearLevel ?? "",
    query.section ?? "",
    query.search.join(","),
  ].join("|")

  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-attendance" />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Attendance
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Campus RFID attendance for{" "}
            {readableDateOf(query.date)}.
          </p>
        </div>
      </div>

      <Suspense key={suspenseKey} fallback={<PanelSkeleton />}>
        <AttendanceContent query={query} />
      </Suspense>
      <Suspense fallback={<PanelSkeleton />}>
        <SubjectHistoryPanel from={from} to={to < from ? from : to} />
      </Suspense>
    </div>
  )
}
