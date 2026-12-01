"use client"

import { useMemo, useState } from "react"
import { Loader2, ScanLine } from "lucide-react"
import { EmptyState } from "@/components/EmptyState"
import { TablePagination } from "@/components/DataTable"
import { SearchTagInput } from "@/components/SearchTagInput"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card"
import { Label } from "@/components/ui/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { filterLiveMonitoringRows, type LiveMonitoringFilters, type LiveMonitoringRow } from "@/features/attendance/LiveMonitoring"
import { formatClockTime, formatDateValue, formatNumber } from "@/lib/Format"

import { MonitoringDateFilter } from "./MonitoringDateFilter"
import { useMonitoringUpdate } from "./MonitoringUpdateProvider"

const pageSize = 20
const emptyFilters: LiveMonitoringFilters = { search: [], tap: "all", program: "all", section: "all" }

export function MonitoringTable({ rows, from, to }: { rows: LiveMonitoringRow[]; from: string; to: string }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(1)
  const update = useMonitoringUpdate()
  const isPending = update?.isPending ?? false
  const programs = useMemo(() => [...new Map(rows.filter(row => row.programId).map(row =>
    [row.programId, { id: row.programId, label: row.programCode || row.programName }]
  )).values()].sort((a, b) => a.label.localeCompare(b.label)), [rows])
  const sections = useMemo(() => [...new Set(rows.map(row => row.section).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), [rows])
  const filtered = useMemo(() => filterLiveMonitoringRows(rows, filters), [rows, filters])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visible = filtered.slice(start, start + pageSize)
  const filtersActive = filters.search.length > 0 || filters.tap !== "all" || filters.program !== "all" || filters.section !== "all"
  function updateFilters(patch: Partial<LiveMonitoringFilters>) {
    setFilters(current => ({ ...current, ...patch }))
    setPage(1)
  }

  return (
    <Card aria-busy={isPending}>
      <CardHeader>
        <CardTitle>Student taps</CardTitle>
        <CardDescription>One row per daily record. Filter by time out to find incomplete or completed records.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div role="search" aria-label="Filter live monitoring" className="flex flex-wrap items-end gap-2">
          <div className="w-full min-w-0 space-y-1 sm:w-56">
            <Label htmlFor="monitoring-search">Search</Label>
            <div className="relative">
              <SearchTagInput id="monitoring-search" label="Search" size="sm"
                className="[&_[data-leading]]:min-h-[calc(2rem-2px)] [&_[data-leading]]:py-0.5 pointer-coarse:[&_[data-leading]]:min-h-[calc(2.75rem-2px)]"
                value={filters.search} onValueChange={value => updateFilters({ search: value })} placeholder="Name, student ID, or RFID" />
            </div>
          </div>
          <div className="w-full min-w-0 space-y-1 sm:w-48">
            <Label htmlFor="monitoring-tap">Time out</Label>
            <Select value={filters.tap} onValueChange={value => updateFilters({ tap: value as LiveMonitoringFilters["tap"] })}>
              <SelectTrigger id="monitoring-tap" size="sm" className="w-full pointer-coarse:min-h-11"><SelectValue className="min-w-0 truncate" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All taps</SelectItem>
                <SelectItem value="in">Awaiting time out</SelectItem>
                <SelectItem value="out">Time out recorded</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full min-w-0 space-y-1 sm:w-40">
            <Label htmlFor="monitoring-program">Program</Label>
            <Select value={filters.program} onValueChange={value => updateFilters({ program: value })}>
              <SelectTrigger id="monitoring-program" size="sm" className="w-full pointer-coarse:min-h-11"><SelectValue className="min-w-0 truncate" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All programs</SelectItem>
                {programs.map(program => <SelectItem key={program.id} value={program.id}>{program.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full min-w-0 space-y-1 sm:w-40">
            <Label htmlFor="monitoring-section">Section</Label>
            <Select value={filters.section} onValueChange={value => updateFilters({ section: value })}>
              <SelectTrigger id="monitoring-section" size="sm" className="w-full pointer-coarse:min-h-11"><SelectValue className="min-w-0 truncate" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sections</SelectItem>
                {sections.map(section => <SelectItem key={section} value={section}>{section}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <MonitoringDateFilter from={from} to={to} />
          <Button size="sm" variant="outline" className="self-end pointer-coarse:min-h-11" disabled={!filtersActive} onClick={() => updateFilters(emptyFilters)}>Clear filters</Button>
        </div>
        {!isPending && visible.length === 0 ? (
          <EmptyState icon={ScanLine} title={filtersActive ? "No matching taps" : "No taps in this date range"}
            description={filtersActive ? "Change or clear the filters." : "Students appear when their RFID taps are recorded."} />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                {["Date", "Name", "Section", "Program", "RFID number", "Time in", "Time out"].map(label => <TableHead key={label} className="px-3">{label}</TableHead>)}
              </TableRow></TableHeader>
              <TableBody>
                {isPending ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-48 text-center">
                      <span role="status" className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Loader2 aria-hidden className="size-4 animate-spin" />
                        Updating taps
                      </span>
                    </TableCell>
                  </TableRow>
                ) : visible.map(row => <TableRow key={row.id}>
                  <TableCell className="px-3 tabular-nums">{formatDateValue(row.attendanceDate)}</TableCell>
                  <TableCell className="px-3 font-medium">{row.name}</TableCell>
                  <TableCell className="px-3">{row.section || "—"}</TableCell>
                  <TableCell className="px-3" title={row.programName}>{row.programCode || row.programName}</TableCell>
                  <TableCell className="px-3 font-mono">{row.rfidNumber || "—"}</TableCell>
                  <TableCell className="px-3 tabular-nums">{formatClockTime(row.timeIn)}</TableCell>
                  <TableCell className="px-3 tabular-nums">{row.timeOut ? formatClockTime(row.timeOut) : <span className="text-muted-foreground">Awaiting time out</span>}</TableCell>
                </TableRow>)}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {filtered.length ? `Showing ${formatNumber(start + 1)}–${formatNumber(start + visible.length)} of ${formatNumber(filtered.length)} students` : "0 students"}
        </p>
        {pageCount > 1 ? <TablePagination page={currentPage} pageCount={pageCount} onPageChange={setPage} /> : null}
      </CardFooter>
    </Card>
  )
}
