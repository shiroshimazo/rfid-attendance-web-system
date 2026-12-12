import { ReportLoadingProvider } from "@/features/reports/ReportLoading"
import { ReportBox } from "@/features/reports/ReportBox"
import { ReportsHeaderSkeleton, ReportsPanelSkeleton } from "@/features/reports/PanelSkeleton"
import { CalendarExceptions } from "@/features/reports/CalendarExceptions"
import { StudentSubjectHistory } from "@/features/subject-attendance/StudentSubjectHistory"
import type { Metadata } from "next"

import { LiveRefresh } from "@/components/LiveRefresh"
import {
  formatRangeLabel,
  getTeacherReportsData,
  parseReportsRange,
  type ReportsRange,
  type ReportsSearchParams,
} from "@/features/reports/TeacherPanel"

import { RecentLogsTable } from "../../admin/reports/components/RecentLogsTable"
import { DateRangePicker } from "./components/DateRangePicker"
import { ExportPdfButton } from "./components/ExportPdfButton"
import { ReportKpiCard } from "./components/KpiCards"
import { SectionAttendanceTable } from "./components/SectionAttendanceTable"
import { StatusChart } from "./components/StatusChart"
import { SummaryChart } from "./components/SummaryChart"

export const metadata: Metadata = {
  title: "Reports",
}

export const dynamic = "force-dynamic"

function ReportsHeader({ range }: { range: ReportsRange }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Reports
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Campus RFID attendance for{" "}
          {formatRangeLabel(range.from, range.to)}.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-2" data-print="hide">
        <DateRangePicker from={range.from} to={range.to} />
        <ExportPdfButton range={range} className="relative my-[7px] h-[30px] after:absolute after:-inset-y-[7px] after:inset-x-0" />
      </div>
    </div>
  )
}

function ReportsContent({ data }: { data: Awaited<ReturnType<typeof getTeacherReportsData>> }) {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <section aria-label="Report key performance indicators" className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[0, 1, 2, 3].map(index => <ReportKpiCard key={index} index={index} kpis={data.kpis} sessionDays={data.sessionDays} />)}
      </section>
      <CalendarExceptions rows={data.calendarExceptions} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 md:gap-6">
        <div className="lg:col-span-2">
          <SummaryChart range={data.range} summary={data.summary} rangeLabel={data.rangeLabel} />
        </div>
        <StatusChart distribution={data.distribution} />
      </div>
      <SectionAttendanceTable rows={data.bySection} rangeLabel={data.rangeLabel} />
      <StudentSubjectHistory studentView={false} rows={data.subjectAttendance} />
      <RecentLogsTable logs={data.attendanceLogs} recentLogs={data.recentLogs} />
    </div>
  )
}

export default async function TeacherReportsPage({
  searchParams,
}: {
  searchParams: Promise<ReportsSearchParams>
}) {
  const range = parseReportsRange(await searchParams)
  const data = getTeacherReportsData(range)

  return (
    <div
      data-print="region"
      className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6"
    >
      <LiveRefresh channel="live-teacher-reports" />
      <ReportLoadingProvider>
        <ReportBox
          data={data}
          header={<ReportsHeader range={range} />}
          fallback={<><ReportsHeaderSkeleton compact /><ReportsPanelSkeleton role="teacher" /></>}
        >
          {result => <ReportsContent key={`${range.from}|${range.to}`} data={result} />}
        </ReportBox>
      </ReportLoadingProvider>
    </div>
  )
}
