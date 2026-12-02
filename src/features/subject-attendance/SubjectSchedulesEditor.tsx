"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  CalendarOff,
  MoreHorizontal,
  Pencil,
  Plus,
  PowerOff,
  RotateCcw,
  Search,
} from "lucide-react"
import { gooeyToast } from "@/components/ui/GoeyToaster"
import { SearchTagInput } from "@/components/SearchTagInput"
import { matchesAnySearchTag } from "@/lib/SearchTags"

import {
  AccountStatusBadge,
  accountStatusLabels,
} from "@/components/AccountStatusBadge"
import {
  SortableHeader,
  TablePagination,
  nextSortState,
  type SortState,
} from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu"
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
import { accountStatuses } from "@/features/shared/Schema"
import { retireSubjectScheduleAction } from "@/features/subject-attendance/Actions"
import {
  weekdayLabel,
  weekdays,
  type SubjectSchedule,
} from "@/features/subject-attendance/Model"
import {
  SubjectScheduleFormDialog,
  schedulableAssignments,
} from "@/features/subject-attendance/ScheduleFormDialog"
import { SubjectScheduleTimeDialog } from "@/features/subject-attendance/SubjectScheduleTimeDialog"
import type { SubjectAssignment } from "@/services/attendance/SubjectAttendance"
import { formatClockTime, formatNumber } from "@/lib/Format"

type SortColumn = "teacher" | "course" | "section" | "campus" | "day" | "time" | "status"

const pageSize = 10

const collator = new Intl.Collator(undefined, { numeric: true })

function compareRows(
  a: SubjectSchedule,
  b: SubjectSchedule,
  column: SortColumn,
  direction: "asc" | "desc"
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "teacher":
      return collator.compare(a.teacher?.full_name ?? "", b.teacher?.full_name ?? "") * factor
    case "course":
      return collator.compare(a.course?.course_code ?? "", b.course?.course_code ?? "") * factor
    case "campus":
      return collator.compare(a.campus, b.campus) * factor
    case "day":
      return (a.day_of_week - b.day_of_week) * factor
    case "time":
      return collator.compare(a.time_start, b.time_start) * factor
    case "status":
      return collator.compare(a.status, b.status) * factor
    default:
      return collator.compare(a.section, b.section) * factor
  }
}

/** One lowercase haystack per row so the search box can stay a substring match. */
function searchText(row: SubjectSchedule) {
  return [
    row.teacher?.full_name,
    row.course?.course_code,
    row.course?.course_name,
    row.section,
    row.campus,
    row.year_level,
    weekdayLabel(row.day_of_week),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
}

export function SubjectSchedulesEditor({
  assignments,
  schedules: allSchedules,
}: {
  assignments: SubjectAssignment[]
  schedules: SubjectSchedule[]
}) {
  const schedules = React.useMemo(
    () => allSchedules.filter((row) => row.status !== "archived"),
    [allSchedules]
  )
  const router = useRouter()
  const [search, setSearch] = React.useState<string[]>([])
  const [day, setDay] = React.useState("all")
  const [campus, setCampus] = React.useState("all")
  const [status, setStatus] = React.useState("all")
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "day",
    direction: "asc",
  })
  const [page, setPage] = React.useState(1)
  const [adding, setAdding] = React.useState(false)
  const [editing, setEditing] = React.useState<SubjectSchedule | null>(null)
  const [pendingId, setPendingId] = React.useState<number | null>(null)

  const choices = React.useMemo(
    () => schedulableAssignments(assignments),
    [assignments]
  )

  // Only campuses that actually appear can be filtered, so no option is a dead end.
  const campuses = React.useMemo(
    () => [...new Set(schedules.map((row) => row.campus))].sort((a, b) => collator.compare(a, b)),
    [schedules]
  )

  const isFiltered =
    search.length > 0 || day !== "all" || campus !== "all" || status !== "all"

  const filtered = React.useMemo(() => {
    return schedules.filter((row) => {
      if (!matchesAnySearchTag(searchText(row), search)) return false
      if (day !== "all" && String(row.day_of_week) !== day) return false
      if (campus !== "all" && row.campus !== campus) return false
      if (status !== "all" && row.status !== status) return false
      return true
    })
  }, [schedules, search, day, campus, status])

  const sorted = React.useMemo(
    () => [...filtered].sort((a, b) => compareRows(a, b, sort.column, sort.direction)),
    [filtered, sort]
  )

  React.useEffect(() => {
    setPage(1)
  }, [search, day, campus, status, schedules])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  function toggleSort(column: SortColumn) {
    setSort((current) => nextSortState(current, column))
  }

  function resetFilters() {
    setSearch([])
    setDay("all")
    setCampus("all")
    setStatus("all")
  }

  async function retire(row: SubjectSchedule) {
    setPendingId(row.id)

    try {
      const result = await retireSubjectScheduleAction(row.id)

      if (result.ok) {
        gooeyToast.success(result.message)
        router.refresh()
      } else {
        gooeyToast.error(result.message)
      }
    } catch {
      gooeyToast.error("Could not archive the subject schedule. Refresh and try again.")
    } finally {
      setPendingId(null)
    }
  }

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Subject schedules</CardTitle>
        <CardDescription>
          Set weekly subject sessions from teaching assignments. Session times are separate from RFID taps. Archiving keeps confirmed attendance.
        </CardDescription>
        <CardAction>
          <Button
            type="button"
            onClick={() => setAdding(true)}
            disabled={choices.length === 0}
          >
            <Plus aria-hidden />
            Add subject schedule
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        {choices.length === 0 ? (
          <p className="rounded-lg border border-dashed px-3 py-2 text-sm text-muted-foreground text-pretty">
            Add an active teaching assignment with a section and campus first.
          </p>
        ) : null}

        <div role="search" className="flex flex-wrap items-start gap-2">
          <div className="w-full min-w-0 sm:w-64">
            <SearchTagInput
              id="subject-schedule-search"
              size="sm"
              className="pointer-coarse:[&_[data-leading]]:min-h-[calc(2.75rem-2px)]"
              label="Search subject schedules"
              value={search}
              onValueChange={setSearch}
              placeholder="Search teacher, subject, section"
            />
          </div>

          <Select value={day} onValueChange={setDay}>
            <SelectTrigger aria-label="Filter by weekday" size="sm" className="w-36 max-w-full min-w-0 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate">
              <SelectValue>
                {day === "all" ? "All days" : weekdayLabel(Number(day))}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All days</SelectItem>
              {weekdays.map((label, index) => (
                <SelectItem key={label} value={String(index)}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={campus} onValueChange={setCampus}>
            <SelectTrigger aria-label="Filter by campus" size="sm" className="w-44 max-w-full min-w-0 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate">
              <SelectValue>
                {campus === "all" ? "All campuses" : campus}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All campuses</SelectItem>
              {campuses.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex max-w-full flex-wrap gap-2">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Filter by status" size="sm" className="w-36 max-w-full min-w-0 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate">
                <SelectValue>
                  {status === "all"
                    ? "All statuses"
                    : accountStatusLabels[
                        status as (typeof accountStatuses)[number]
                      ]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {accountStatuses.filter((value) => value !== "archived").map((value) => (
                  <SelectItem key={value} value={value}>
                    {accountStatusLabels[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isFiltered ? (
              <Button
                variant="outline"
                size="icon-sm"
                className="pointer-coarse:size-11"
                aria-label="Clear filters"
                onClick={resetFilters}
              >
                <RotateCcw aria-hidden />
              </Button>
            ) : null}
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={schedules.length > 0 ? Search : CalendarOff}
            title={
              schedules.length > 0
                ? "No matching subject schedules"
                : "No subject schedules yet"
            }
            description={
              schedules.length > 0
                ? "Change the search, day, campus, or status."
                : "Add a subject schedule to set weekly session times."
            }
          />
        ) : (
          <div className="min-w-0 overflow-x-auto rounded-lg border">
            <Table aria-label="Subject schedules" className="min-w-[50rem] table-fixed sm:min-w-[57rem] lg:min-w-[66rem]">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <SortableHeader
                    column="teacher"
                    label="Name"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="course"
                    label="Subject code"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="section"
                    label="Section"
                    sort={sort}
                    onSort={toggleSort}
                    className="w-28 hidden px-3 sm:table-cell"
                  />
                  <SortableHeader
                    column="campus"
                    label="Campus"
                    sort={sort}
                    onSort={toggleSort}
                    className="w-36 hidden px-3 lg:table-cell"
                  />
                  <SortableHeader
                    column="day"
                    label="Day"
                    sort={sort}
                    onSort={toggleSort}
                    className="w-28 px-3"
                  />
                  <SortableHeader
                    column="time"
                    label="Time"
                    sort={sort}
                    onSort={toggleSort}
                    className="w-52 px-3"
                  />
                  <SortableHeader
                    column="status"
                    label="Status"
                    sort={sort}
                    onSort={toggleSort}
                    className="w-28 px-3"
                  />
                  <TableHead className="w-20 px-3 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="whitespace-normal wrap-anywhere px-3">
                      <p className="font-medium">
                        {row.teacher?.full_name ?? "—"}
                      </p>
                      <p className="text-xs text-muted-foreground sm:hidden">
                        {row.section} · {row.campus}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-normal wrap-anywhere px-3">
                      <p className="font-medium">
                        {row.course?.course_code ?? "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.course?.course_name ?? ""}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-normal wrap-anywhere hidden px-3 tabular-nums sm:table-cell">
                      {row.section}
                    </TableCell>
                    <TableCell className="whitespace-normal wrap-anywhere hidden px-3 lg:table-cell">
                      {row.campus}
                    </TableCell>
                    <TableCell className="px-3">
                      {weekdayLabel(row.day_of_week)}
                    </TableCell>
                    <TableCell className="px-3 tabular-nums">
                      {formatClockTime(row.time_start)} –{" "}
                      {formatClockTime(row.time_end)}
                      <span className="ml-1 text-xs text-muted-foreground">
                        PHT
                      </span>
                    </TableCell>
                    <TableCell className="px-3">
                      <AccountStatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="px-3 text-right">
                      {row.status === "active" ? (
                        <DropdownMenu modal={false}>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={pendingId === row.id}
                              aria-label={`Actions for ${row.course?.course_code ?? "subject"} on ${weekdayLabel(row.day_of_week)}`}
                            >
                              <MoreHorizontal aria-hidden />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>
                              {row.course?.course_code ?? "Subject"} ·{" "}
                              {row.section}
                            </DropdownMenuLabel>
                            <DropdownMenuItem onSelect={() => setEditing(row)}>
                              <Pencil aria-hidden />
                              Edit schedule time
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => {
                                void retire(row)
                              }}
                            >
                              <PowerOff aria-hidden />
                              Archive schedule
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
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
            {formatNumber(sorted.length)} schedules
          </p>
          <TablePagination
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </CardFooter>
      ) : null}

      <SubjectScheduleFormDialog
        open={adding}
        onOpenChange={setAdding}
        assignments={assignments}
        onCreated={() => router.refresh()}
      />

      <SubjectScheduleTimeDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
        schedule={editing}
        onSaved={() => router.refresh()}
      />
    </Card>
  )
}
