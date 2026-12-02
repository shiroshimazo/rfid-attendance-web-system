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
  const compact = idPrefix === "program" || idPrefix === "subject"
  const statusOptions = compact
    ? [{ value: "all", label: "All Status" }, ...catalogStatusFilters.filter(option => option.value !== "current" && option.value !== "all")]
    : catalogStatusFilters
  const isFiltered =
    search.length > 0 || status !== (compact ? "all" : "current") || program !== "all"

  return (
    <div role="search" className={compact ? "flex flex-wrap items-start gap-2" : "grid gap-2 sm:grid-cols-2 lg:grid-cols-4"}>
      <div className={compact ? "w-full min-w-0 sm:w-52" : "relative sm:col-span-2"}>
        <SearchTagInput
          id={`${idPrefix}-search`}
          size={compact ? "sm" : "md"}
          className={compact ? "pointer-coarse:[&_[data-leading]]:min-h-[calc(2.75rem-2px)]" : undefined}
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
            size={compact ? "sm" : "default"}
            className={compact ? "w-40 max-w-full min-w-0 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate" : "w-full"}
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
          <SelectTrigger aria-label="Filter by status" size={compact ? "sm" : "default"} className={compact ? "w-36 pointer-coarse:min-h-11" : "w-full"}>
            <SelectValue>
              {statusOptions.find((option) => option.value === status)
                ?.label ?? "Active and inactive"}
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
            className={compact ? "size-8 pointer-coarse:size-11" : undefined}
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
