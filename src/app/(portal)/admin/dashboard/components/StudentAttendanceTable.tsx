"use client"

import * as React from "react"
import { Search, UsersRound } from "lucide-react"

import {
  AttendanceStatusBadge,
  RfidStatusBadge,
} from "@/components/AttendanceStatusBadge"
import { TablePagination } from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { TableFilterSelect, TableSearch } from "@/components/TableFilters"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/Select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import type { StudentAttendanceRow } from "@/features/attendance/Dashboard"
import { formatClockTime, formatNumber } from "@/lib/Format"
import { matchesAnySearchTagIn } from "@/lib/SearchTags"

const searchPlaceholder = "Search name, ID, or section"
const pageSize = 10

const statusFilters = ["All", "Present", "Late", "Absent", "NoRecord", "NoClasses", "OnlineManual"] as const

type StatusFilter = (typeof statusFilters)[number]

export function StudentAttendanceTable({
  students,
  today,
}: {
  students: StudentAttendanceRow[]
  today: string
}) {
  const [query, setQuery] = React.useState<string[]>([])
  const [status, setStatus] = React.useState<StatusFilter>("All")
  const [page, setPage] = React.useState(1)

  const filtered = React.useMemo(() => {
    return students.filter((student) => {
      if (status !== "All" && student.status !== status) return false

      return matchesAnySearchTagIn(
        [student.name, student.studentId, student.section, student.yearLevel],
        query
      )
    })
  }, [students, query, status])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const rows = filtered.slice(start, start + pageSize)
  const remainingRows = pageCount > 1 ? pageSize - rows.length : 0

  return (
    <Card>
      <CardHeader className="flex flex-col items-start">
        <CardTitle>Student attendance</CardTitle>
        <CardDescription>
          Live RFID attendance for {today}
        </CardDescription>
        <div className="flex w-full flex-wrap items-start gap-x-4 gap-y-1">
          <TableSearch
            id="student-search"
            label="Search students"
            value={query}
            onValueChange={(value) => {
              setQuery(value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
          />
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value as StatusFilter)
              setPage(1)
            }}
          >
            <TableFilterSelect
              aria-label="Filter by attendance status"
              className="w-[calc(15ch+3.75rem)]"
            >
              <SelectValue />
            </TableFilterSelect>
            <SelectContent align="end">
              {statusFilters.map((option) => (
                <SelectItem key={option} value={option}>
                  {option === "All" ? "All statuses" : option === "NoRecord" ? "No tap yet" : option === "NoClasses" ? "No classes" : option === "OnlineManual" ? "Online / manual" : option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {students.length === 0 ? (
          <EmptyState
            icon={UsersRound}
            title="No active students"
            description="Add students to start tracking attendance."
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching students"
            description="Try another search or status."
          />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="px-3">Name</TableHead>
                  <TableHead className="px-3">Program</TableHead>
                  <TableHead className="hidden px-3 md:table-cell">
                    Year level
                  </TableHead>
                  <TableHead className="hidden px-3 lg:table-cell">
                    Section
                  </TableHead>
                  <TableHead className="px-3">Status</TableHead>
                  <TableHead className="px-3 text-right">Time in</TableHead>
                  <TableHead className="px-3 text-right">Time out</TableHead>
                  <TableHead className="hidden px-3 sm:table-cell">
                    RFID status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((student) => (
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
                    <TableCell className="px-3">{student.programCode}</TableCell>
                    <TableCell className="hidden px-3 md:table-cell">
                      {student.yearLevel}
                    </TableCell>
                    <TableCell className="hidden px-3 lg:table-cell">
                      {student.section}
                    </TableCell>
                    <TableCell className="px-3">
                      <AttendanceStatusBadge status={student.status} />
                    </TableCell>
                    <TableCell className="px-3 text-right tabular-nums">
                      {formatClockTime(student.timeIn)}
                    </TableCell>
                    <TableCell className="px-3 text-right tabular-nums">
                      {formatClockTime(student.timeOut)}
                    </TableCell>
                    <TableCell className="hidden px-3 sm:table-cell">
                      <RfidStatusBadge status={student.rfidStatus} />
                    </TableCell>
                  </TableRow>
                ))}
                {remainingRows > 0 ? (
                  <TableRow
                    aria-hidden="true"
                    className="border-0 hover:bg-transparent print:hidden"
                    style={{ height: `calc(var(--table-row-height) * ${remainingRows})` }}
                  >
                    <TableCell colSpan={8} className="p-0" />
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {rows.length > 0 ? (
        <CardFooter className="flex-wrap justify-between gap-3 [&_[data-slot=pagination-content]]:flex-wrap">
          <p
            aria-live="polite"
            className="text-sm text-muted-foreground tabular-nums"
          >
            Showing {formatNumber(start + 1)} to{" "}
            {formatNumber(start + rows.length)} of{" "}
            {formatNumber(filtered.length)} students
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
