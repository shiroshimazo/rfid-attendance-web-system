"use client"

import { TableFilterSelect, TableSearch, tableFilterIconClassName } from "@/components/TableFilters"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/Button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/Select"
import {
  attendanceRowStatuses,
  attendanceStatusLabel,
} from "@/features/attendance/Schema"
import type { TeacherStudentsOptions } from "@/features/students/TeacherDirectory"

export interface StudentsFilters {
  /** The search terms; a row is kept when it matches at least one of them. */
  search: string[]
  program: string
  yearLevel: string
  section: string
  /** Today's attendance status, including Late. */
  status: string
}

export const emptyStudentsFilters: StudentsFilters = {
  search: [],
  program: "all",
  yearLevel: "all",
  section: "all",
  status: "all",
}

export function isStudentsFiltered(filters: StudentsFilters) {
  return (
    filters.search.length > 0 ||
    filters.program !== "all" ||
    filters.yearLevel !== "all" ||
    filters.section !== "all" ||
    filters.status !== "all"
  )
}

/** Client-side filters; every option comes from the teacher's assignments. */
export function FiltersBar({
  filters,
  onChange,
  options,
}: {
  filters: StudentsFilters
  onChange: (filters: StudentsFilters) => void
  options: TeacherStudentsOptions
}) {
  const selectedProgram =
    filters.program === "all"
      ? "All programs"
      : (options.programs.find(
          (option) => String(option.id) === filters.program
        )?.code ?? "All programs")

  return (
    <div role="search" className="flex flex-wrap items-start gap-x-4 gap-y-1">
      <TableSearch
        id="students-search"
        label="Search students"
        value={filters.search}
        onValueChange={(value) => onChange({ ...filters, search: value })}
        placeholder="Search name or student ID"
      />

      <Select
        value={filters.program}
        onValueChange={(value) => onChange({ ...filters, program: value })}
      >
        <TableFilterSelect aria-label="Filter by program">
          <SelectValue>{selectedProgram}</SelectValue>
        </TableFilterSelect>
        <SelectContent>
          <SelectItem value="all">All programs</SelectItem>
          {options.programs.map((option) => (
            <SelectItem key={option.id} value={String(option.id)}>
              {option.code}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.yearLevel}
        onValueChange={(value) => onChange({ ...filters, yearLevel: value })}
      >
        <TableFilterSelect aria-label="Filter by year level">
          <SelectValue>
            {filters.yearLevel === "all" ? "All year levels" : filters.yearLevel}
          </SelectValue>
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
        value={filters.status}
        onValueChange={(value) => onChange({ ...filters, status: value })}
      >
        <TableFilterSelect aria-label="Filter by attendance status" className="w-44">
          <SelectValue>
            {filters.status === "all"
              ? "All statuses"
              : attendanceStatusLabel(filters.status)}
          </SelectValue>
        </TableFilterSelect>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {attendanceRowStatuses.map((status) => (
            <SelectItem key={status} value={status}>
              {attendanceStatusLabel(status)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        <Select
          value={filters.section}
          onValueChange={(value) => onChange({ ...filters, section: value })}
        >
          <TableFilterSelect aria-label="Filter by section">
            <SelectValue>
              {filters.section === "all" ? "All sections" : filters.section}
            </SelectValue>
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

        {isStudentsFiltered(filters) ? (
          <Button
            variant="outline"
            size="icon-sm"
            className={tableFilterIconClassName}
            aria-label="Clear filters"
            onClick={() => onChange(emptyStudentsFilters)}
          >
            <RotateCcw aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  )
}
