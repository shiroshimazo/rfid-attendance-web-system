"use client"

import { ReportLoadingRow, useReportLoading } from "@/features/reports/ReportLoading"
import { TableFilterSelect, TableSearchInput } from "@/components/TableFilters"
import * as React from "react"
import { LayoutGrid } from "lucide-react"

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
import type { SectionBreakdown } from "@/features/reports/Panel"
import { formatNumber, formatPercent } from "@/lib/Format"

type SortColumn =
  | "program"
  | "yearLevel"
  | "section"
  | "campus"
  | "total"
  | "present"
  | "late"
  | "absent"
  | "rate"

const pageSize = 10

const filterFields = [
  { key: "program", label: "Program", all: "All programs" },
  { key: "yearLevel", label: "Year level", all: "All year levels" },
  { key: "campus", label: "Campus", all: "All campuses" },
  { key: "section", label: "Section", all: "All sections" },
] as const

const collator = new Intl.Collator(undefined, { numeric: true })

function compareRows(
  a: SectionBreakdown,
  b: SectionBreakdown,
  column: SortColumn,
  direction: "asc" | "desc"
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "yearLevel":
      return collator.compare(a.yearLevel, b.yearLevel) * factor
    case "campus":
      return collator.compare(a.campus, b.campus) * factor
    case "section":
      return collator.compare(a.section, b.section) * factor
    case "total":
      return (a.total - b.total) * factor
    case "present":
      return (a.present - b.present) * factor
    case "late":
      return (a.late - b.late) * factor
    case "absent":
      return (a.absent - b.absent) * factor
    case "rate":
      return ((a.rate ?? -1) - (b.rate ?? -1)) * factor
    default:
      return collator.compare(a.program, b.program) * factor
  }
}

export function AttendanceBySectionTable({
  rows,
  rangeLabel,
}: {
  rows: SectionBreakdown[]
  rangeLabel: string
}) {
  const pending = useReportLoading()
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "program",
    direction: "asc",
  })
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState({ program: "", yearLevel: "", campus: "", section: "" })
  const term = search.trim().toLowerCase()
  const options = React.useMemo(() => filterFields.map(field => ({
    ...field,
    values: [...new Set(rows.map(row => row[field.key]).filter(Boolean))].sort(collator.compare),
  })), [rows])

  const sorted = React.useMemo(
    () => rows.filter(row =>
      filterFields.every(({ key }) => !filters[key] || filters[key] === row[key]) &&
      (!term || filterFields.some(({ key }) => row[key].toLowerCase().includes(term)))
    ).sort((a, b) => compareRows(a, b, sort.column, sort.direction)),
    [rows, filters, term, sort]
  )

  React.useEffect(() => {
    setPage(1)
  }, [rows])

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
        <CardTitle>Attendance by section</CardTitle>
        <CardDescription>
          Section totals for {rangeLabel}. Present includes late arrivals.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-1" data-print="hide">
          <TableSearchInput maxLength={200} value={search}
            aria-label="Search by program, year level, campus, or section"
            placeholder="Program or section"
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
                {values.map(value => <SelectItem key={value} value={`value:${value}`}>{value}</SelectItem>)}
              </SelectContent>
            </Select>
          ))}
        </div>
        {!pending && visible.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title={rows.length ? "No matching sections" : "No sections to report"}
            description={rows.length ? "Change your search or filters." : "Add student class details to see section totals."}
          />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <SortableHeader
                    column="program"
                    label="Program"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="yearLevel"
                    label="Year level"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="campus"
                    label="Campus"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="section"
                    label="Section"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                  <SortableHeader
                    column="total"
                    label="Students"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 md:table-cell"
                  />
                  <SortableHeader
                    column="present"
                    label="Present"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 lg:table-cell"
                  />
                  <SortableHeader
                    column="late"
                    label="Late"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 lg:table-cell"
                  />
                  <SortableHeader
                    column="absent"
                    label="Absent"
                    sort={sort}
                    onSort={toggleSort}
                    className="hidden px-3 lg:table-cell"
                  />
                  <SortableHeader
                    column="rate"
                    label="Attendance rate"
                    sort={sort}
                    onSort={toggleSort}
                    className="px-3"
                  />
                </TableRow>
              </TableHeader>
              <TableBody>
                <ReportLoadingRow columns={9}>
                  {visible.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell className="px-3">
                        <Badge
                          variant="outline"
                          className="border-primary/25 bg-primary/5"
                        >
                          {row.program}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-3">{row.yearLevel}</TableCell>
                      <TableCell className="px-3">{row.campus}</TableCell>
                      <TableCell className="px-3">{row.section}</TableCell>
                      <TableCell className="hidden px-3 tabular-nums md:table-cell">
                        {formatNumber(row.total)}
                      </TableCell>
                      <TableCell className="hidden px-3 tabular-nums lg:table-cell">
                        {formatNumber(row.present)}
                      </TableCell>
                      <TableCell className="hidden px-3 tabular-nums lg:table-cell">
                        {formatNumber(row.late)}
                      </TableCell>
                      <TableCell className="hidden px-3 tabular-nums lg:table-cell">
                        {formatNumber(row.absent)}
                      </TableCell>
                      <TableCell className="px-3 tabular-nums">
                        {row.rate === null ? "—" : formatPercent(row.rate)}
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
            {formatNumber(sorted.length)} sections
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
