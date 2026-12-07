"use client"

import { TableFilterSelect } from "@/components/TableFilters"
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
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { attendanceStatusLabel } from "@/features/attendance/Schema"
import { smsStatuses } from "@/features/sms-logs/Query"
import { EmptyState } from "@/components/EmptyState"
import { SmsStatusBadge } from "@/components/SmsStatusBadge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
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
  const titleId = React.useId()
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const detailsButtonRef = React.useRef<HTMLButtonElement>(null)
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
  const canClearFilters = rows.length > 0 && (status !== "all" || sms !== "all")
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
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle><h2 id={titleId} ref={titleRef} tabIndex={-1}>Attendance history</h2></CardTitle>
      </CardHeader>

      <CardContent className="@container space-y-3 max-sm:px-4">
        <div className="flex flex-wrap gap-2">
          <Select value={status} onValueChange={setStatus}>
            <TableFilterSelect aria-label="Attendance status" className="w-48"><SelectValue /></TableFilterSelect>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              {["Attended", ...Object.keys(statusOrder), ...(status === "NoRecord" ? ["NoRecord"] : [])].map(value =>
                <SelectItem key={value} value={value}>{attendanceStatusLabel(value)}</SelectItem>
              )}
            </SelectContent>
          </Select>
          <Select value={sms} onValueChange={setSms}>
            <TableFilterSelect aria-label="SMS status" className="w-44"><SelectValue /></TableFilterSelect>
            <SelectContent>
              <SelectItem value="all">SMS status</SelectItem>
              {smsStatuses.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}
              <SelectItem value="none">No SMS</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {visible.length === 0 ? (
          <>
            <EmptyState
              icon={CalendarX2}
              title={canClearFilters ? "No matches" : "No records yet"}
              description={canClearFilters ? "No records match the selected filters." : "Check again after a tap or calendar update."}
            />
            {canClearFilters && (
              <Button variant="outline" className="min-h-11" onClick={() => {
                setStatus("all")
                setSms("all")
              }}>
                Clear filters
              </Button>
            )}
          </>
        ) : (
          <div className="rounded-lg border">
            <Table role="table" aria-labelledby={titleId} className="@max-lg:block">
              <TableHeader role="rowgroup" className="@max-lg:block">
                <TableRow role="row" className="bg-muted/50 @max-lg:flex @max-lg:[&_button]:min-h-11">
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
                    className="hidden px-3 @lg:table-cell"
                  />
                  <TableHead scope="col" className="sr-only @lg:hidden">Time in</TableHead>
                  <SortableHeader
                    column="timeOut"
                    label="Time out"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 @lg:table-cell"
                  />
                  <TableHead scope="col" className="sr-only @lg:hidden">Time out</TableHead>
                  <SortableHeader
                    column="rfidStatus"
                    label="RFID"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 @2xl:table-cell"
                  />
                  <SortableHeader
                    column="smsStatus"
                    label="SMS"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 @2xl:table-cell"
                  />
                  <TableHead scope="col" className="px-3 @max-lg:sr-only">
                    <span className="sr-only">Details</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody role="rowgroup" className="@max-lg:block">
                {visible.map((row) => (
                  <TableRow key={row.id} role="row" className="@max-lg:grid @max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @max-lg:items-center @max-lg:gap-x-3 @max-lg:gap-y-2 @max-lg:px-3 @max-lg:py-3">
                    <TableHead scope="row" role="rowheader" className="h-auto px-3 py-2 tabular-nums @max-lg:col-span-2 @max-lg:p-0">
                      {formatDateValue(row.date)}
                    </TableHead>
                    <TableCell role="cell" className="px-3 @max-lg:col-span-2 @max-lg:col-start-1 @max-lg:row-start-2 @max-lg:p-0">
                      {row.status === "Present" ? attendanceStatusLabel(row.status) : <AttendanceStatusBadge status={row.status} />}
                    </TableCell>
                    <TableCell role="cell" className="px-3 tabular-nums @max-lg:col-start-1 @max-lg:row-start-3 @max-lg:p-0">
                      <span aria-hidden className="block text-xs text-muted-foreground @lg:hidden">Time in</span>
                      {formatClockTime(row.timeIn)}
                    </TableCell>
                    <TableCell role="cell" className="px-3 tabular-nums @max-lg:col-start-2 @max-lg:row-start-3 @max-lg:p-0">
                      <span aria-hidden className="block text-xs text-muted-foreground @lg:hidden">Time out</span>
                      {formatClockTime(row.timeOut)}
                    </TableCell>
                    <TableCell className="hidden px-3 @2xl:table-cell">
                      {row.hasTap ? <RfidStatusBadge status={row.rfidStatus} /> : <span className="text-muted-foreground">No tap</span>}
                    </TableCell>
                    <TableCell className="hidden px-3 @2xl:table-cell">
                      {row.smsStatus ? (
                        <SmsStatusBadge status={row.smsStatus} />
                      ) : (
                        <span className="text-muted-foreground">No SMS</span>
                      )}
                    </TableCell>
                    <TableCell role="cell" className="px-3 text-right @max-lg:col-start-3 @max-lg:row-span-2 @max-lg:row-start-1 @max-lg:p-0">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="size-11"
                        aria-label={`View details for ${formatDateValue(row.date)}`}
                        onClick={event => {
                          detailsButtonRef.current = event.currentTarget
                          setSelected(row)
                        }}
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
        <CardFooter className="flex-wrap justify-between gap-3 max-sm:px-4 [&_[data-slot=pagination]]:max-w-full [&_[data-slot=pagination-content]]:flex-wrap">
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
        onCloseAutoFocus={event => {
          event.preventDefault()
          const button = detailsButtonRef.current
          const focusTarget = button?.isConnected ? button : titleRef.current
          focusTarget?.focus()
        }}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      />
    </Card>
  )
}
