import { ReportLoadingProvider } from "@/features/reports/ReportLoading"
import { CalendarExceptions } from "@/features/reports/CalendarExceptions"
import type { Metadata } from "next"

import { LiveRefresh } from "@/components/LiveRefresh"
import {
  formatRangeLabel,
  getAdminReportSummary,
  parseReportsRange,
  type ReportsRange,
  type ReportsSearchParams,
  formatReportTimestamp,
} from "@/features/reports/Panel"

import { AttendanceBySectionTable } from "./components/AttendanceBySectionTable"
import { AttendanceBySubjectTable } from "./components/AttendanceBySubjectTable"
import { DateRangePicker } from "./components/DateRangePicker"
import { ExportPdfButton } from "./components/ExportPdfButton"
import { GroupBreakdownChart } from "./components/GroupBreakdownChart"
import { ReportKpiCard } from "./components/KpiCards"
import { SmsReportRecords } from "@/features/reports/SmsReportRecords"
import { RecentLogsTable } from "./components/RecentLogsTable"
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
          School attendance for{" "}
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

function ReportsContent({ data, range }: { range: ReportsRange; data: Awaited<ReturnType<typeof getAdminReportSummary>> }) {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <h2 className="text-lg font-semibold">Attendance overview</h2>
      <section aria-label="Report key performance indicators" className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[0, 1, 2, 3].map(index => <ReportKpiCard key={index} index={index} kpis={data.kpis} sessionDays={data.sessionDays} />)}
      </section>
      <CalendarExceptions rows={data.calendarExceptions} />
      <div className="grid grid-cols-1 items-stretch gap-4 md:gap-6 lg:grid-cols-2">
        <SummaryChart range={range} summary={data.summary} rangeLabel={data.rangeLabel} />
        <StatusChart distribution={data.distribution} />
      </div>
      <GroupBreakdownChart byProgram={data.byProgram} byYearLevel={data.byYearLevel} />
      <AttendanceBySectionTable rows={data.bySection} rangeLabel={data.rangeLabel} />
      <AttendanceBySubjectTable range={range} />
      <RecentLogsTable logs={data.attendanceLogs} recentLogs={data.recentLogs} />
      <SmsReportRecords records={data.smsLogs.map(({ id, attendance_id, attendanceDate, studentName, studentId, parent_contact_number, sms_status, created_at, sent_at }) => ({
        id, attendance_id, attendanceDate, studentName, studentId, parent_contact_number, sms_status,
        created: formatReportTimestamp(created_at),
        sent: sent_at ? formatReportTimestamp(sent_at) : "Not recorded",
      }))} />
    </div>
  )
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<ReportsSearchParams>
}) {
  const range = parseReportsRange(await searchParams)
  const data = await getAdminReportSummary(range)

  return (
    <div
      data-print="region"
      className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6"
    >
      <LiveRefresh channel="live-admin-reports" tables={["students", "attendance_records", "programs", "rfid_cards", "sms_notifications", "calendar_entries", "attendance_day_marks", "subject_attendance"]} />
      <ReportLoadingProvider>
        <ReportsHeader range={range} />
        <ReportsContent data={data} range={range} />
      </ReportLoadingProvider>
    </div>
  )
}
