"use client"

import * as React from "react"
import { CalendarX2, Search } from "lucide-react"

import { AttendanceStatusBadge } from "@/components/AttendanceStatusBadge"
import {
  SortableHeader,
  TablePagination,
  nextSortState,
  type SortState,
} from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { Badge } from "@/components/ui/Badge"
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
import type { AttendancePanelRow } from "@/features/attendance/Panel"
import { formatClockTime, formatNumber } from "@/lib/Format"

type SortColumn =
  | "date"
  | "name"
  | "program"
  | "yearLevel"
  | "section"
  | "status"
  | "timeIn"
  | "timeOut"

const pageSize = 10

const statusOrder: Record<AttendancePanelRow["status"], number> = {
  NoClasses: 5,
  OnlineManual: 6,
  Present: 0,
  Late: 1,
  LegacyRecord: 4,
  Absent: 3,
  NoRecord: 4,
}

const collator = new Intl.Collator(undefined, { numeric: true })

function compareTimes(a: string | null, b: string | null) {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1

  return a.localeCompare(b)
}

function compareRows(
  a: AttendancePanelRow,
  b: AttendancePanelRow,
  column: SortColumn,
  direction: "asc" | "desc"
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "date":
      return a.date.localeCompare(b.date) * factor
    case "program":
      return collator.compare(a.programCode, b.programCode) * factor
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
    default:
      return collator.compare(a.name, b.name) * factor
  }
}

export function AttendanceTable({
  rows,
  readableDate,
  hasStudents,
  children,
}: {
  rows: AttendancePanelRow[]
  readableDate: string
  children: React.ReactNode
  hasStudents: boolean
}) {
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "name",
    direction: "asc",
  })
  const [page, setPage] = React.useState(1)

  const sorted = React.useMemo(
    () =>
      [...rows].sort((a, b) => compareRows(a, b, sort.column, sort.direction)),
    [rows, sort]
  )

  React.useEffect(() => {
    setPage(1)
  }, [rows])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  function toggleSort(column: SortColumn) {
    setSort((current) => nextSortState(current, column))
  }

  return (
    <Card>
      <CardHeader className="flex flex-col items-start">
        <CardTitle>Attendance records</CardTitle>
        <CardDescription>
          RFID taps for {readableDate}.
        </CardDescription>
        {children}
      </CardHeader>

      <CardContent>
        {visible.length === 0 ? (
          <EmptyState
            icon={hasStudents ? Search : CalendarX2}
            title={
              hasStudents ? "No matching records" : "No student records yet"
            }
            description={
              hasStudents
                ? "Change the search, date, or filters."
                : "Add students to start tracking attendance."
            }
          />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <SortableHeader column="date" label="Date" sort={sort} onSort={toggleSort} className="px-3" />
                  <SortableHeader
                    column="name"
                    label="Student name"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="program"
                    label="Program"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 md:table-cell"
                  />
                  <SortableHeader
                    column="yearLevel"
                    label="Year level"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 lg:table-cell"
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
                    label="Attendance status"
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => (
                  <TableRow key={`${row.date}-${row.id}`}>
                    <TableCell className="px-3 tabular-nums">{row.date}</TableCell>
                    <TableCell className="px-3">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {row.studentId}
                      </p>
                    </TableCell>
                    <TableCell className="hidden px-3 md:table-cell">
                      <Badge
                        variant="outline"
                        className="border-primary/25 bg-primary/5"
                        title={row.programName}
                      >
                        {row.programCode}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden px-3 lg:table-cell">
                      {row.yearLevel}
                    </TableCell>
                    <TableCell className="hidden px-3 lg:table-cell">
                      {row.section}
                    </TableCell>
                    <TableCell className="px-3">
                      <AttendanceStatusBadge status={row.status} /><p className="mt-1 text-xs text-muted-foreground">{row.campus}</p>
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums sm:table-cell">
                      {formatClockTime(row.timeIn)}
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums sm:table-cell">
                      {formatClockTime(row.timeOut)}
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
            {formatNumber(sorted.length)} student-days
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
