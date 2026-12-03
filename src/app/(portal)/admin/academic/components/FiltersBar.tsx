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
  catalogStatusFilters,
  type CatalogStatusFilter,
} from "@/features/academic/Schema"

export interface ProgramFilterOption {
  value: string
  label: string
}

/** Search, program, and status filters shared by the three catalog tables. */
export function FiltersBar({
  idPrefix,
  searchLabel,
  searchPlaceholder,
  search,
  onSearchChange,
  status,
  onStatusChange,
  programs,
  program = "all",
  onProgramChange,
  onClear,
}: {
  idPrefix: string
  searchLabel: string
  searchPlaceholder: string
  /** The search terms; a row is kept when it matches at least one of them. */
  search: string[]
  onSearchChange: (value: string[]) => void
  status: CatalogStatusFilter
  onStatusChange: (value: CatalogStatusFilter) => void
  /** Omitted on the Programs tab, which lists the programs themselves. */
  programs?: ProgramFilterOption[]
  program?: string
  onProgramChange?: (value: string) => void
  onClear: () => void
}) {
  const statusOptions = [
    { value: "all", label: "All Status" },
    ...catalogStatusFilters.filter(option => option.value !== "current" && option.value !== "all"),
  ]
  const isFiltered =
    search.length > 0 || status !== "all" || program !== "all"

  return (
    <div role="search" className="flex flex-wrap items-start gap-x-4 gap-y-1">
      <TableSearch
        id={`${idPrefix}-search`}
        label={searchLabel}
        value={search}
        onValueChange={onSearchChange}
        placeholder={searchPlaceholder}
      />

      {programs && onProgramChange ? (
        <Select value={program} onValueChange={onProgramChange}>
          <TableFilterSelect
            aria-label="Filter by program"
          >
            <SelectValue>
              {program === "all"
                ? "All programs"
                : (programs.find((option) => option.value === program)?.label ??
                  "All programs")}
            </SelectValue>
          </TableFilterSelect>
          <SelectContent>
            <SelectItem value="all">All programs</SelectItem>
            {programs.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}

      <div className="flex gap-2">
        <Select
          value={status}
          onValueChange={(value) => onStatusChange(value as CatalogStatusFilter)}
        >
          <TableFilterSelect aria-label="Filter by status" className="w-36">
            <SelectValue>
              {statusOptions.find((option) => option.value === status)
                ?.label ?? "All Status"}
            </SelectValue>
          </TableFilterSelect>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isFiltered ? (
          <Button
            variant="outline"
            size="icon-sm"
            className={tableFilterIconClassName}
            aria-label="Clear filters"
            onClick={onClear}
          >
            <RotateCcw aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  )
}
