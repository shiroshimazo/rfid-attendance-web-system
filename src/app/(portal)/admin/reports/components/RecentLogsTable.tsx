"use client"

import { ReportLoadingRow, useReportLoading } from "@/features/reports/ReportLoading"
import { TableFilterSelect, TableSearchInput } from "@/components/TableFilters"
import * as React from "react"
import { ScanLine } from "lucide-react"
import { format, parseISO } from "date-fns"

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
import { EmptyState } from "@/components/EmptyState"
import { Badge } from "@/components/ui/Badge"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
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
import type { AttendanceLog } from "@/features/reports/Panel"
import { attendanceStatusLabel } from "@/features/attendance/Schema"
import { formatClockTime, formatNumber } from "@/lib/Format"

type SortColumn =
  | "time"
  | "studentName"
  | "program"
  | "yearLevel"
  | "section"
  | "status"
  | "rfidStatus"

const pageSize = 10

const filterFields = [
  { key: "program", label: "Program", all: "All programs" },
  { key: "yearLevel", label: "Year level", all: "All year levels" },
  { key: "section", label: "Section", all: "All sections" },
  { key: "status", label: "Status", all: "All statuses" },
] as const

const collator = new Intl.Collator(undefined, { numeric: true })

function compareRows(
  a: AttendanceLog,
  b: AttendanceLog,
  column: SortColumn,
  direction: "asc" | "desc"
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "studentName":
      return collator.compare(a.studentName, b.studentName) * factor
    case "program":
      return collator.compare(a.program, b.program) * factor
    case "yearLevel":
      return collator.compare(a.yearLevel, b.yearLevel) * factor
    case "section":
      return collator.compare(a.section, b.section) * factor
    case "status":
      return collator.compare(a.status, b.status) * factor
    case "rfidStatus":
      return collator.compare(a.rfidStatus, b.rfidStatus) * factor
    default:
      return a.time.localeCompare(b.time) * factor
  }
}

export function RecentLogsTable({ logs, recentLogs }: { logs: AttendanceLog[]; recentLogs: AttendanceLog[] }) {
  const pending = useReportLoading()
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "time",
    direction: "desc",
  })
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState({ program: "", yearLevel: "", section: "", status: "" })
  const term = search.trim().toLowerCase()
  const filtering = Boolean(term) || Object.values(filters).some(Boolean)
  const options = React.useMemo(() => filterFields.map(field => ({
    ...field,
    values: [...new Set(logs.map(log => log[field.key]).filter(Boolean))].sort(collator.compare),
  })), [logs])

  const sorted = React.useMemo(
    () => {
      const matches = filtering ? logs.filter(log =>
        filterFields.every(({ key }) => !filters[key] || filters[key] === log[key]) &&
        `${log.studentName} ${log.program} ${log.yearLevel} ${log.section}`.toLowerCase().includes(term)
      ) : [...recentLogs]
      return matches.sort((a, b) => compareRows(a, b, sort.column, sort.direction))
    },
    [filtering, filters, logs, recentLogs, sort, term]
  )

  React.useEffect(() => {
    setPage(1)
  }, [logs])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  function toggleSort(column: SortColumn) {
    setSort((current) => nextSortState(current, column))
  }

  return (
    <Card data-print="block">
      <CardHeader>
        <CardTitle>Recent attendance</CardTitle>
        <CardDescription>
          {filtering ? `${sorted.length} matching` : `Latest ${recentLogs.length}`} of {logs.length} records. The PDF includes all records for these dates. Card status is current.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-1" data-print="hide">
          <TableSearchInput maxLength={200} value={search}
            aria-label="Search by name, program, year level, or section"
            placeholder="Name or section"
            onChange={event => { setSearch(event.target.value); setPage(1) }} />
          {options.map(({ key, label, all, values }) => (
            <Select key={key} value={filters[key] ? `value:${filters[key]}` : "all"}
              onValueChange={value => {
                setFilters(current => ({ ...current, [key]: value === "all" ? "" : value.slice("value:".length) }))
                setPage(1)
              }}>
              <TableFilterSelect aria-label={`Filter by ${label.toLowerCase()}`}>
                <SelectValue />
              </TableFilterSelect>
              <SelectContent>
                <SelectItem value="all">{all}</SelectItem>
                {values.map(value => <SelectItem key={value} value={`value:${value}`}>
                  {key === "status" ? attendanceStatusLabel(value) : value}
                </SelectItem>)}
              </SelectContent>
            </Select>
          ))}
        </div>
        {!pending && visible.length === 0 ? (
          <EmptyState
            icon={ScanLine}
            title={logs.length ? "No matching attendance" : "No taps recorded"}
            description={logs.length ? "Change your search or filters." : "Choose another date range."}
          />
        ) : (
          <div className="rounded-lg border">
            <Table className="min-w-md table-fixed sm:min-w-xl md:min-w-2xl lg:min-w-4xl [&_td]:whitespace-normal [&_td]:wrap-anywhere">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <SortableHeader
                    column="time"
                    label="In / out (PHT)"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="studentName"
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
                    label="Status"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="rfidStatus"
                    label="RFID card"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 sm:table-cell"
                  />
                </TableRow>
              </TableHeader>
              <TableBody>
                <ReportLoadingRow columns={7}>
                  {visible.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="px-3">
                        <p className="font-medium tabular-nums">
                          {formatClockTime(log.timeIn)} / {formatClockTime(log.timeOut)}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {format(parseISO(log.date), "d MMM yyyy")}
                        </p>
                      </TableCell>
                      <TableCell className="px-3">
                        <p className="font-medium">{log.studentName}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {log.studentId} ? {log.studentStatus}
                        </p>
                      </TableCell>
                      <TableCell className="hidden px-3 md:table-cell">
                        <Badge
                          variant="outline"
                          className="border-primary/25 bg-primary/5"
                        >
                          {log.program}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden px-3 lg:table-cell">
                        {log.yearLevel}
                      </TableCell>
                      <TableCell className="hidden px-3 lg:table-cell">
                        {log.section}<br />{log.campus}
                      </TableCell>
                      <TableCell className="px-3">
                        <AttendanceStatusBadge status={log.status} />{log.status !== log.recordedStatus && <p className="mt-1 text-xs text-muted-foreground">Tap status: {attendanceStatusLabel(log.recordedStatus)}</p>}{log.calendarCampus && <p className="text-xs text-muted-foreground">Calendar: {log.calendarCampus}</p>}
                      </TableCell>
                      <TableCell className="hidden px-3 sm:table-cell">
                        <p className="mb-1 font-mono text-xs">{log.rfidNumber}</p>
                        <RfidStatusBadge status={log.rfidStatus} />
                      </TableCell>
                    </TableRow>
                  ))}
                </ReportLoadingRow>
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {!pending && visible.length > 0 ? (
        <CardFooter className="flex-wrap justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm text-muted-foreground tabular-nums"
          >
            Showing {formatNumber(start + 1)} to{" "}
            {formatNumber(start + visible.length)} of{" "}
            {formatNumber(sorted.length)} logs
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
