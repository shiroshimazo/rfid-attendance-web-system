"use client"

import * as React from "react"
import { Search, UsersRound } from "lucide-react"

import {
  AttendanceStatusBadge,
  RfidStatusBadge,
} from "@/components/AttendanceStatusBadge"
import { EmptyState } from "@/components/EmptyState"
import { SearchTagInput } from "@/components/SearchTagInput"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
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
  const [visible, setVisible] = React.useState(pageSize)

  const filtered = React.useMemo(() => {
    return students.filter((student) => {
      if (status !== "All" && student.status !== status) return false

      return matchesAnySearchTagIn(
        [student.name, student.studentId, student.section, student.yearLevel],
        query
      )
    })
  }, [students, query, status])

  // Any filter change restarts paging so the list never opens mid-way down.
  React.useEffect(() => {
    setVisible(pageSize)
  }, [query, status])

  const rows = filtered.slice(0, visible)

  return (
    <Card>
      <CardHeader className="flex flex-col items-start">
        <CardTitle>Student attendance</CardTitle>
        <CardDescription>
          Live RFID attendance for {today}
        </CardDescription>
        <div className="flex w-full flex-wrap items-start gap-x-4 gap-y-1">
          <div className="relative grid max-w-full items-start py-[7px] text-sm">
            <label htmlFor="student-search" aria-hidden="true" className="absolute inset-0 cursor-text" />
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap pl-[41px] pr-[13px]">{searchPlaceholder}</span>
            <SearchTagInput
              id="student-search"
              label="Search students"
              value={query}
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              size="sm"
              className="col-start-1 row-start-1 [--tag-input-padding:4px_12px] [--tag-input-leading-padding:40px] [--tag-input-icon-left:12px] [&_[data-slot=tag-input-control]]:[--control-height:30px] [&_[data-slot=tag-input-control]]:rounded-lg! [&_[data-slot=tag-input-control]:focus-within]:border-muted-foreground! [&_[data-slot=tag-input-control]:focus-within]:shadow-none!"
            />
          </div>
          <Select
            value={status}
            onValueChange={(value) => setStatus(value as StatusFilter)}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by attendance status"
              className="relative my-[7px] w-[calc(15ch+3.75rem)] gap-[12px] rounded-lg px-3 py-0 after:absolute after:-inset-y-[7px] after:inset-x-0 data-[size=sm]:h-[30px]"
            >
              <SelectValue />
            </SelectTrigger>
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
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {rows.length > 0 ? (
        <CardFooter className="justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm text-muted-foreground tabular-nums"
          >
            Showing {formatNumber(rows.length)} of {formatNumber(filtered.length)}{" "}
            students
          </p>
          {visible < filtered.length ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVisible((current) => current + pageSize)}
            >
              Show more
            </Button>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  )
}
