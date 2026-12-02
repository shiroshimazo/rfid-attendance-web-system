"use client"

import * as React from "react"
import { CalendarX2, Eye } from "lucide-react"

import {
  AttendanceStatusBadge,
  RfidStatusBadge,
} from "@/components/AttendanceStatusBadge"
import {
  SortableHeader,
  TablePagination,
  nextSortState,
  type SortState,
} from "@/components/DataTable"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { attendanceStatusLabel } from "@/features/attendance/Schema"
import { smsStatuses } from "@/features/sms-logs/Query"
import { EmptyState } from "@/components/EmptyState"
import { SmsStatusBadge } from "@/components/SmsStatusBadge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import type { StudentAttendanceRow } from "@/features/attendance/StudentAttendance"
import { formatClockTime, formatDateValue, formatNumber } from "@/lib/Format"

import { AttendanceDetailDialog } from "./AttendanceDetailDialog"

type SortColumn =
  | "date"
  | "status"
  | "timeIn"
  | "timeOut"
  | "rfidStatus"
  | "smsStatus"

const pageSize = 10

const statusOrder: Record<StudentAttendanceRow["status"], number> = {
  NoClasses: 5,
  OnlineManual: 6,
  Present: 0,
  Late: 1,
  LegacyRecord: 4,
  Absent: 3,
}

function compareTimes(a: string | null, b: string | null) {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1

  return a.localeCompare(b)
}

function compareRows(
  a: StudentAttendanceRow,
  b: StudentAttendanceRow,
  column: SortColumn,
  direction: "asc" | "desc"
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "status":
      return (statusOrder[a.status] - statusOrder[b.status]) * factor
    case "timeIn":
      return compareTimes(a.timeIn, b.timeIn) * factor
    case "timeOut":
      return compareTimes(a.timeOut, b.timeOut) * factor
    case "rfidStatus":
      return a.rfidStatus.localeCompare(b.rfidStatus) * factor
    case "smsStatus":
      return (a.smsStatus ?? "").localeCompare(b.smsStatus ?? "") * factor
    default:
      return a.date.localeCompare(b.date) * factor
  }
}

export function AttendanceHistoryTable({
  rows,
  initialStatus = "all",
}: {
  initialStatus?: string
  rows: StudentAttendanceRow[]
}) {
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "date",
    direction: "desc",
  })
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<StudentAttendanceRow | null>(
    null
  )

  const [status, setStatus] = React.useState(initialStatus)
  const [sms, setSms] = React.useState("all")
  const filtered = status !== "all" || sms !== "all"
  const sorted = React.useMemo(() => rows.filter(row => {
    const matchesStatus = status === "all" || row.status === status ||
      (status === "Attended" && (row.status === "Present" || row.status === "Late"))
    return matchesStatus && (sms === "all" || (row.smsStatus ?? "none") === sms)
  }).sort((a, b) => compareRows(a, b, sort.column, sort.direction)), [rows, sort, status, sms])

  React.useEffect(() => {
    setPage(1)
  }, [rows, status, sms])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  function toggleSort(column: SortColumn) {
    setSort((current) => nextSortState(current, column))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance history</CardTitle>
        <CardDescription>
          View a record for details.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger size="sm" aria-label="Attendance status" className="w-48 max-w-full pointer-coarse:min-h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              {["Attended", ...Object.keys(statusOrder), ...(status === "NoRecord" ? ["NoRecord"] : [])].map(value =>
                <SelectItem key={value} value={value}>{attendanceStatusLabel(value)}</SelectItem>
              )}
            </SelectContent>
          </Select>
          <Select value={sms} onValueChange={setSms}>
            <SelectTrigger size="sm" aria-label="SMS status" className="w-36 max-w-full pointer-coarse:min-h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">SMS status</SelectItem>
              {smsStatuses.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}
              <SelectItem value="none">No SMS</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {visible.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title={filtered ? "No matches" : "No records yet"}
            description={filtered ? "Change the attendance or SMS status." : "Check again after a tap or calendar update."}
          />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <SortableHeader
                    column="date"
                    label="Date"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="status"
                    label="Status"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="timeIn"
                    label="Time in"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 sm:table-cell"
                  />
                  <SortableHeader
                    column="timeOut"
                    label="Time out"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 sm:table-cell"
                  />
                  <SortableHeader
                    column="rfidStatus"
                    label="RFID"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 md:table-cell"
                  />
                  <SortableHeader
                    column="smsStatus"
                    label="SMS"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 md:table-cell"
                  />
                  <TableHead className="px-3">
                    <span className="sr-only">Details</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="px-3 font-medium tabular-nums">
                      {formatDateValue(row.date)}
                    </TableCell>
                    <TableCell className="px-3">
                      <AttendanceStatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums sm:table-cell">
                      {formatClockTime(row.timeIn)}
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums sm:table-cell">
                      {formatClockTime(row.timeOut)}
                    </TableCell>
                    <TableCell className="hidden px-3 md:table-cell">
                      {row.hasTap ? <RfidStatusBadge status={row.rfidStatus} /> : <span className="text-muted-foreground">No tap</span>}
                    </TableCell>
                    <TableCell className="hidden px-3 md:table-cell">
                      {row.smsStatus ? (
                        <SmsStatusBadge status={row.smsStatus} />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="px-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View details for ${formatDateValue(row.date)}`}
                        onClick={() => setSelected(row)}
                      >
                        <Eye aria-hidden />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {visible.length > 0 ? (
        <CardFooter className="flex-wrap justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm text-muted-foreground tabular-nums"
          >
            Showing {formatNumber(start + 1)} to{" "}
            {formatNumber(start + visible.length)} of{" "}
            {formatNumber(sorted.length)} records
          </p>
          <TablePagination
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </CardFooter>
      ) : null}

      <AttendanceDetailDialog
        record={selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      />
    </Card>
  )
}
