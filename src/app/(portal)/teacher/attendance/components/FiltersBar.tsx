"use client"

import { TableDateFilter, TableFilterSelect, TableSearch, tableFilterIconClassName } from "@/components/TableFilters"
import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { RotateCcw } from "lucide-react"

import { ProgramCombobox } from "@/components/ProgramCombobox"
import { Button } from "@/components/ui/Button"
import { toDateKey } from "@/components/ui/DatePicker"
import { Label } from "@/components/ui/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/Select"
import type { TeacherAttendancePanelOptions } from "@/features/attendance/TeacherAttendance"
import {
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
  options: TeacherAttendancePanelOptions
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

  const filtersActive = isAttendancePanelFiltered(query)

  return (
    <div
      role="search"
      aria-busy={isPending}
      className="flex flex-wrap items-start gap-x-4 gap-y-1"
    >
      <TableSearch
        id="attendance-search"
        label="Search students"
        value={search}
        onValueChange={setSearch}
        placeholder="Search name or student ID"
      />

      <div className="max-w-full">
        <Label htmlFor="attendance-date" className="sr-only">
          Attendance date
        </Label>
        <TableDateFilter
          id="attendance-date"
          value={query.date}
          max={toDateKey(new Date())}
          clearable={false}
          placeholder="Pick a date"
          onChange={(date) => applyParams({ date })}
        />
      </div>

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

      <div className="max-w-full">
        <Label htmlFor="attendance-program" className="sr-only">
          Filter by program
        </Label>
        <ProgramCombobox
          id="attendance-program"
          className="my-[7px] h-[30px] w-56 max-w-full rounded-lg has-[[data-slot=input-group-control]:focus-visible]:border-muted-foreground has-[[data-slot=input-group-control]:focus-visible]:ring-0"
          programs={options.programs}
          value={query.programId === null ? "" : String(query.programId)}
          onChange={(value) => applyParams({ program: value || null })}
        />
      </div>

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

      <div className="flex gap-2">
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
    </div>
  )
}
