"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { RotateCcw } from "lucide-react"

import { TableDateRangeFilter, TableFilterSelect, TableSearch, tableFilterIconClassName } from "@/components/TableFilters"
import { Button } from "@/components/ui/Button"
import { parseISO } from "date-fns"
import { schoolDateKey } from "@/lib/SchoolTime"
import { Label } from "@/components/ui/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/Select"
import type { AttendancePanelOptions } from "@/features/attendance/Panel"
import {
  attendanceRangeError,
  toDateKey,
  attendanceDisplayStatuses,
  attendanceStatusLabel,
  isAttendancePanelFiltered,
  type AttendancePanelQuery,
} from "@/features/attendance/Schema"
import { searchTagsEqual } from "@/lib/SearchTags"

const searchDebounceMs = 350

type ParamPatch = Record<string, string | string[] | null>

export function FiltersBar({
  query,
  options,
}: {
  query: AttendancePanelQuery
  options: AttendancePanelOptions
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = React.useTransition()
  const [search, setSearch] = React.useState<string[]>(query.search)

  const applyParams = React.useCallback(
    (patch: ParamPatch) => {
      const next = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(patch)) {
        next.delete(key)

        if (value === null) continue

        const values = Array.isArray(value) ? value : [value]

        for (const entry of values) {
          if (entry === "") continue
          next.append(key, entry)
        }
      }

      const queryString = next.toString()

      startTransition(() => {
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
          scroll: false,
        })
      })
    },
    [pathname, router, searchParams]
  )

  React.useEffect(() => {
    setSearch((current) =>
      searchTagsEqual(current, query.search) ? current : query.search
    )
  }, [query.search])

  React.useEffect(() => {
    if (searchTagsEqual(search, query.search)) return

    const timer = setTimeout(() => applyParams({ search }), searchDebounceMs)

    return () => clearTimeout(timer)
  }, [search, query.search, applyParams])

  const [rangeError, setRangeError] = React.useState<string | null>(null)
  const filtersActive = isAttendancePanelFiltered(query)

  return (
    <div
      role="search"
      aria-label="Filter attendance records"
      aria-busy={isPending}
      className="flex w-full flex-wrap items-start gap-x-4 gap-y-1"
    >
      <TableSearch
        id="attendance-search"
        label="Search students"
        value={search}
        onValueChange={setSearch}
        placeholder="Search name or student ID"
      />

      <Select
        value={query.status}
        onValueChange={(value) =>
          applyParams({ status: value === "all" ? null : value })
        }
      >
        <TableFilterSelect aria-label="Filter by attendance status" className="w-44">
          <SelectValue>
            {query.status === "all"
              ? "All statuses"
              : attendanceStatusLabel(query.status)}
          </SelectValue>
        </TableFilterSelect>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="Attended">Present and late</SelectItem>
          {attendanceDisplayStatuses.map((status) => (
            <SelectItem key={status} value={status}>
              {attendanceStatusLabel(status)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={query.programId === null ? "all" : String(query.programId)}
        onValueChange={(value) => applyParams({ program: value === "all" ? null : value })}
      >
        <TableFilterSelect aria-label="Filter by program">
          <SelectValue placeholder="All programs" />
        </TableFilterSelect>
        <SelectContent>
          <SelectItem value="all">All programs</SelectItem>
          {options.programs.map((program) => (
            <SelectItem key={program.id} value={String(program.id)}>
              {program.code}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={query.yearLevel ?? "all"}
        onValueChange={(value) =>
          applyParams({ yearLevel: value === "all" ? null : value })
        }
      >
        <TableFilterSelect aria-label="Filter by year level">
          <SelectValue>{query.yearLevel ?? "All year levels"}</SelectValue>
        </TableFilterSelect>
        <SelectContent>
          <SelectItem value="all">All year levels</SelectItem>
          {options.yearLevels.map((yearLevel) => (
            <SelectItem key={yearLevel} value={yearLevel}>
              {yearLevel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={query.section ?? "all"}
        onValueChange={(value) =>
          applyParams({ section: value === "all" ? null : value })
        }
      >
        <TableFilterSelect aria-label="Filter by section">
          <SelectValue>{query.section ?? "All sections"}</SelectValue>
        </TableFilterSelect>
        <SelectContent>
          <SelectItem value="all">All sections</SelectItem>
          {options.sections.map((section) => (
            <SelectItem key={section} value={section}>
              {section}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="max-w-full">
        <Label htmlFor="attendance-date" className="sr-only">
          Attendance date
        </Label>
        <TableDateRangeFilter
          id="attendance-date"
          resetOnSelect
          value={{ from: parseISO(query.fromDate ?? query.date), to: parseISO(query.date) }}
          onApply={range => {
            if (!range?.from || !range.to) return
            const today = schoolDateKey(new Date())
            const end = toDateKey(range.to)
            const error = attendanceRangeError(range.from, parseISO(end > today ? today : end))
            setRangeError(error)
            if (error) return
            applyParams({ recordsFrom: toDateKey(range.from), date: end > today ? today : end })
          }}
        />
        {rangeError && <p role="alert" className="text-sm text-destructive">{rangeError}</p>}
      </div>

      {filtersActive ? (
        <Button
          variant="outline"
          size="icon-sm"
          className={tableFilterIconClassName}
          aria-label="Clear filters"
          onClick={() =>
            applyParams({
              search: null,
              status: null,
              program: null,
              yearLevel: null,
              section: null,
            })
          }
        >
          <RotateCcw aria-hidden />
        </Button>
      ) : null}
    </div>
  )
}
