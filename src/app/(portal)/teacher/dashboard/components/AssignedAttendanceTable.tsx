"use client"

import * as React from "react"
import { Search, UsersRound } from "lucide-react"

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
import { TableFilterSelect } from "@/components/TableFilters"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/InputGroup"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { attendanceStatusLabel } from "@/features/attendance/Schema"
import { EmptyState } from "@/components/EmptyState"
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
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import type {
  StudentRfidStatus,
  TeacherStudentAttendanceRow,
} from "@/features/attendance/TeacherDashboard"
import { formatClockTime, formatNumber } from "@/lib/Format"

type SortColumn =
  | "name"
  | "yearLevel"
  | "section"
  | "status"
  | "timeIn"
  | "timeOut"
  | "rfidStatus"

const pageSize = 10

const statusOrder: Record<TeacherStudentAttendanceRow["status"], number> = {
  NoClasses: 5,
  OnlineManual: 6,
  Present: 0,
  Late: 1,
  LegacyRecord: 4,
  Absent: 3,
  NoRecord: 4,
}

const rfidOrder: Record<StudentRfidStatus, number> = {
  Active: 0,
  Inactive: 1,
  Lost: 2,
  Deactivated: 3,
  Unassigned: 4,
}

const collator = new Intl.Collator(undefined, { numeric: true })

function compareTimes(a: string | null, b: string | null) {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1

  return a.localeCompare(b)
}

function compareRows(
  a: TeacherStudentAttendanceRow,
  b: TeacherStudentAttendanceRow,
  column: SortColumn,
  direction: "asc" | "desc"
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "yearLevel":
      return collator.compare(a.yearLevel, b.yearLevel) * factor
    case "section":
      return collator.compare(a.section, b.section) * factor
    case "status":
      return (statusOrder[a.status] - statusOrder[b.status]) * factor
    case "timeIn":
      return compareTimes(a.timeIn, b.timeIn) * factor
    case "timeOut":
      return compareTimes(a.timeOut, b.timeOut) * factor
    case "rfidStatus":
      return (rfidOrder[a.rfidStatus] - rfidOrder[b.rfidStatus]) * factor
    default:
      return collator.compare(a.name, b.name) * factor
  }
}

export function AssignedAttendanceTable({
  students,
  today,
}: {
  students: TeacherStudentAttendanceRow[]
  today: string
}) {
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "name",
    direction: "asc",
  })
  const [page, setPage] = React.useState(1)

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [rfidStatus, setRfidStatus] = React.useState("")

  const sorted = React.useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter(student =>
      (!status || student.status === status) &&
      (!rfidStatus || student.rfidStatus === rfidStatus) &&
      (student.name.toLowerCase().includes(term) || student.studentId.toLowerCase().includes(term))
    ).sort((a, b) => compareRows(a, b, sort.column, sort.direction))
  }, [students, search, status, rfidStatus, sort])

  React.useEffect(() => {
    setPage(1)
  }, [students, search, status, rfidStatus])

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
        <CardTitle>Today&apos;s Assigned Attendance</CardTitle>
        <CardDescription>
          Time-in and time-out taps for assigned students on {today}
        </CardDescription>
        <div role="search" aria-label="Assigned attendance" className="flex flex-wrap items-center gap-x-3">
          <InputGroup className="my-[7px] h-[30px] w-64 max-w-full rounded-lg has-[[data-slot=input-group-control]:focus-visible]:ring-0">
            <InputGroupAddon aria-hidden="true"><Search /></InputGroupAddon>
            <InputGroupInput
              id="assigned-attendance-search"
              type="search"
              aria-label="Search by name or student ID"
              placeholder="Search name or student ID"
              className="h-full py-0"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </InputGroup>
          <Select value={status || "all"} onValueChange={value => setStatus(value === "all" ? "" : value)}>
            <TableFilterSelect aria-label="Attendance status" className="w-48">
              <SelectValue />
            </TableFilterSelect>
            <SelectContent>
              <SelectItem value="all">All attendance statuses</SelectItem>
              {Object.keys(statusOrder).map(value => (
                <SelectItem key={value} value={value}>{attendanceStatusLabel(value)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={rfidStatus || "all"} onValueChange={value => setRfidStatus(value === "all" ? "" : value)}>
            <TableFilterSelect aria-label="RFID status">
              <SelectValue />
            </TableFilterSelect>
            <SelectContent>
              <SelectItem value="all">All RFID statuses</SelectItem>
              {Object.keys(rfidOrder).map(value => (
                <SelectItem key={value} value={value}>{value}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {visible.length === 0 ? (
          <EmptyState
            icon={UsersRound}
            title={students.length ? "No matching students" : "No assigned students"}
            description={students.length ? "Adjust your search or filters." : "Students in your class assignments appear here once enrolled."}
          />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <SortableHeader
                    column="name"
                    label="Student Name"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="yearLevel"
                    label="Year Level"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 md:table-cell"
                  />
                  <SortableHeader
                    column="section"
                    label="Section"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 lg:table-cell"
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
                    label="Time In"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 sm:table-cell"
                  />
                  <SortableHeader
                    column="timeOut"
                    label="Time Out"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 sm:table-cell"
                  />
                  <SortableHeader
                    column="rfidStatus"
                    label="RFID Status"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 sm:table-cell"
                  />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="px-3">
                      <span className="font-medium">{student.name}</span>
                      <span className="block text-xs text-muted-foreground tabular-nums md:hidden">
                        {student.studentId} · {student.yearLevel} ·{" "}
                        {student.section}
                      </span>
                      <span className="hidden text-xs text-muted-foreground tabular-nums md:block">
                        {student.studentId}
                      </span>
                    </TableCell>
                    <TableCell className="hidden px-3 md:table-cell">
                      {student.yearLevel}
                    </TableCell>
                    <TableCell className="hidden px-3 lg:table-cell">
                      {student.section}
                    </TableCell>
                    <TableCell className="px-3">
                      <AttendanceStatusBadge status={student.status} />
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums sm:table-cell">
                      {formatClockTime(student.timeIn)}
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums sm:table-cell">
                      {formatClockTime(student.timeOut)}
                    </TableCell>
                    <TableCell className="hidden px-3 sm:table-cell">
                      <RfidStatusBadge status={student.rfidStatus} />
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
            {formatNumber(sorted.length)} students
          </p>
          <TablePagination
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </CardFooter>
      ) : null}
    </Card>
  )
}
