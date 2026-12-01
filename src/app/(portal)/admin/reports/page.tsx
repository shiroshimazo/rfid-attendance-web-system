import { ReportBox } from "@/features/reports/ReportBox"
import { KpiCardSkeleton, TableCardSkeleton, ChartCardSkeleton, CalendarExceptionsSkeleton, SmsRecordsSkeleton } from "@/features/reports/PanelSkeleton"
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
        <ExportPdfButton range={range} />
      </div>
    </div>
  )
}

function ReportsContent({ data, range }: { range: ReportsRange; data: ReturnType<typeof getAdminReportSummary> }) {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <h2 className="text-lg font-semibold">Attendance overview</h2>
      <section aria-label="Report key performance indicators" className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[0, 1, 2, 3].map(index => <ReportBox key={index} data={data} fallback={<KpiCardSkeleton />}>
          {data => <ReportKpiCard index={index} kpis={data.kpis} sessionDays={data.sessionDays} />}
        </ReportBox>)}
      </section>
      <ReportBox data={data} fallback={<CalendarExceptionsSkeleton />}>
        {data => <CalendarExceptions rows={data.calendarExceptions} />}
      </ReportBox>
      <div className="grid grid-cols-1 items-stretch gap-4 md:gap-6 lg:grid-cols-2">
          <ReportBox data={data} fallback={<ChartCardSkeleton />}>
            {data => <SummaryChart range={range} summary={data.summary} rangeLabel={data.rangeLabel} />}
          </ReportBox>
        <ReportBox data={data} fallback={<ChartCardSkeleton status />}>
          {data => <StatusChart distribution={data.distribution} />}
        </ReportBox>
      </div>
      <ReportBox data={data} fallback={<ChartCardSkeleton breakdown />}>
        {data => <GroupBreakdownChart byProgram={data.byProgram} byYearLevel={data.byYearLevel} />}
      </ReportBox>
      <ReportBox data={data} fallback={<TableCardSkeleton title="Attendance by section" columns={["px-3", "px-3", "px-3", "px-3", "hidden px-3 md:table-cell", "hidden px-3 lg:table-cell", "hidden px-3 lg:table-cell", "hidden px-3 lg:table-cell", "px-3"]} />}>
        {data => <AttendanceBySectionTable rows={data.bySection} rangeLabel={data.rangeLabel} />}
      </ReportBox>
      <AttendanceBySubjectTable key={`${range.from}/${range.to}`} range={range} />

      <ReportBox data={data} fallback={<TableCardSkeleton title="Recent attendance" columns={["px-3", "px-3", "hidden px-3 md:table-cell", "hidden px-3 lg:table-cell", "hidden px-3 lg:table-cell", "px-3", "hidden px-3 sm:table-cell"]} multiline />}>
        {data => <RecentLogsTable key={`${range.from}/${range.to}`} logs={data.attendanceLogs} recentLogs={data.recentLogs} />}
      </ReportBox>
      <ReportBox data={data} fallback={<SmsRecordsSkeleton />}>
        {data => <SmsReportRecords records={data.smsLogs.map(({ id, attendance_id, attendanceDate, studentName, studentId, parent_contact_number, sms_status, created_at, sent_at }) => ({
          id, attendance_id, attendanceDate, studentName, studentId, parent_contact_number, sms_status,
          created: formatReportTimestamp(created_at),
          sent: sent_at ? formatReportTimestamp(sent_at) : "Not recorded",
        }))} />}
      </ReportBox>
    </div>
  )
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<ReportsSearchParams>
}) {
  const range = parseReportsRange(await searchParams)
  const data = getAdminReportSummary(range)

  return (
    <div
      data-print="region"
      className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6"
    >
      <LiveRefresh channel="live-admin-reports" />
      <ReportsHeader range={range} />
      <ReportsContent key={`${range.from}|${range.to}`} data={data} range={range} />
    </div>
  )
}
