"use client"

import { RotateCcw } from "lucide-react"

import { SearchTagInput } from "@/components/SearchTagInput"
import { Button } from "@/components/ui/Button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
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
    <div role="search" className="flex flex-wrap items-start gap-2">
      <div className="w-full min-w-0 sm:w-52">
        <SearchTagInput
          id={`${idPrefix}-search`}
          size="sm"
          className="pointer-coarse:[&_[data-leading]]:min-h-[calc(2.75rem-2px)]"
          label={searchLabel}
          value={search}
          onValueChange={onSearchChange}
          placeholder={searchPlaceholder}
        />
      </div>

      {programs && onProgramChange ? (
        <Select value={program} onValueChange={onProgramChange}>
          <SelectTrigger
            aria-label="Filter by program"
            size="sm"
            className="w-40 max-w-full min-w-0 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate"
          >
            <SelectValue>
              {program === "all"
                ? "All programs"
                : (programs.find((option) => option.value === program)?.label ??
                  "All programs")}
            </SelectValue>
          </SelectTrigger>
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
          <SelectTrigger aria-label="Filter by status" size="sm" className="w-36 pointer-coarse:min-h-11">
            <SelectValue>
              {statusOptions.find((option) => option.value === status)
                ?.label ?? "All Status"}
            </SelectValue>
          </SelectTrigger>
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
            size="icon"
            className="size-8 pointer-coarse:size-11"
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
