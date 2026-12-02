"use client"

import { parseISO } from "date-fns"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { useId, useState } from "react"
import { SlidersHorizontal, X } from "lucide-react"
import { pilotCampuses } from "@/features/academic/Pilot"
import { AttendanceStatusBadge } from "@/components/AttendanceStatusBadge"
import { SortableHeader, TablePagination, nextSortState, type SortState } from "@/components/DataTable"
import { SearchTagInput } from "@/components/SearchTagInput"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { DatePicker, toDateKey } from "@/components/ui/DatePicker"
import { Label } from "@/components/ui/Label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { formatClockTime } from "@/lib/Format"
import { subjectTotals, type SubjectAttendanceRow } from "@/features/subject-attendance/Model"
import { emptySubjectFilters, filterSubjectHistory, type SubjectHistoryFilters, type SubjectHistorySort } from "@/features/subject-attendance/StudentHistoryModel"

type AdminRange = { from: string; to: string }

function AdminDateFilter({ range, resetPage }: { range: AdminRange; resetPage: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  return <DateRangePicker
    showMobilePresets
    className="h-8 max-w-full gap-1 px-2 sm:w-auto pointer-coarse:min-h-11 [&_div]:gap-1"
    value={{ from: parseISO(range.from), to: parseISO(range.to) }}
    onApply={value => {
      if (!value?.from || !value.to) return
      const next = new URLSearchParams(params)
      next.set("subjectFrom", toDateKey(value.from))
      next.set("subjectTo", toDateKey(value.to))
      resetPage()
      router.replace(`${pathname}?${next}`, { scroll: false })
    }}
  />
}

function FilterSelect({ label, value, options, onChange, compact = false, allLabel = `All ${label.toLowerCase()}` }: { allLabel?: string; compact?: boolean; label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return <Select value={value || "__all"} onValueChange={value => onChange(value === "__all" ? "" : value)}>
    <SelectTrigger aria-label={label} size={compact ? "sm" : "default"} className={compact ? "w-full min-w-0 sm:w-36 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate" : "w-full data-[size=default]:h-10"}><SelectValue placeholder={label} /></SelectTrigger>
    <SelectContent><SelectItem value="__all">{allLabel}</SelectItem>{options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
  </Select>
}

export function StudentSubjectHistory({ rows, studentView = true, adminRange }: { adminRange?: AdminRange; rows: SubjectAttendanceRow[]; studentView?: boolean }) {
  const compact = studentView || Boolean(adminRange)
  const id = useId()
  const [filters, setFilters] = useState<SubjectHistoryFilters>(emptySubjectFilters)
  const [sort, setSort] = useState<SortState<SubjectHistorySort>>({ column: "date", direction: "desc" })
  const [page, setPage] = useState(1)
  function change(key: keyof SubjectHistoryFilters, value: string) { setFilters(old => ({ ...old, [key]: value })); setPage(1) }
  function changeSearch(value: string[]) { setFilters(old => ({ ...old, search: value })); setPage(1) }
  const filtered = filterSubjectHistory(rows, filters, sort.column, sort.direction)
  const totals = subjectTotals(filtered)
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * 10, currentPage * 10)
  const options = (key: "course_code" | "campus" | "teacher_name") => [...new Set(rows.map(row => row[key]))].sort()
  const labels: Record<keyof SubjectHistoryFilters, string> = { search: "Search", from: "From", to: "To", subject: "Subject", result: "Result", campus: "Campus", teacher: "Teacher" }
  const active = (Object.keys(filters) as (keyof SubjectHistoryFilters)[]).filter(key => key === "search" ? filters.search.length > 0 : Boolean(filters[key]))
  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to)
  function onSort(column: SubjectHistorySort) { setSort(old => nextSortState(old, column)); setPage(1) }
  return <Card className="min-w-0">
    <CardHeader><CardTitle>Subject Attendance</CardTitle><CardDescription>Teachers confirm Present, Late, or Absent. Rates use confirmed sessions only. RFID taps do not confirm subject attendance.</CardDescription></CardHeader>
    <CardContent className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-live="polite">
        {[["Present", totals.present], ["Late", totals.late], ["Absent", totals.absent], ["Attendance rate", totals.rate === null ? "No confirmations" : `${totals.rate.toFixed(1)}%`]].map(([label, value]) => <div key={label} className={`rounded-lg border p-4 ${label === "Attendance rate" ? "bg-muted/50" : ""}`}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd></div>)}
      </dl>
      <div className={compact ? "flex flex-wrap items-end gap-2" : "grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_auto_160px_150px_auto]"} role="search" aria-label="Filter subject attendance">
        <div className={compact ? "w-full min-w-0 sm:w-80" : "relative"}>
          <SearchTagInput
            id={`${id}-search`}
            label="Search subject attendance"
            className={compact ? "[&_[data-leading]]:min-h-11 sm:[&_[data-leading]]:min-h-[calc(2rem-2px)] [&_[data-leading]>span[aria-hidden=true]]:whitespace-normal" : undefined}
            value={filters.search}
            onValueChange={changeSearch}
            placeholder={adminRange ? "Search Subject, Teacher, Student, Section" : "Search student, subject, section…"}
            size={compact ? "sm" : "lg"}
          />
        </div>
        {!compact && <Popover><PopoverTrigger asChild><Button variant="outline" className="h-10">Date range{filters.from || filters.to ? " · Active" : ""}</Button></PopoverTrigger><PopoverContent className="w-80 space-y-3" align="start"><div className="space-y-1"><Label htmlFor={`${id}-from`}>From date</Label><DatePicker id={`${id}-from`} value={filters.from} max={filters.to || undefined} onChange={value => change("from", value)} /></div><div className="space-y-1"><Label htmlFor={`${id}-to`}>To date</Label><DatePicker id={`${id}-to`} value={filters.to} min={filters.from || undefined} onChange={value => change("to", value)} /></div><p className="text-xs text-muted-foreground">Includes both dates. Leave blank for all dates.</p></PopoverContent></Popover>}
        {adminRange && <FilterSelect compact label="Campus" allLabel="All Campus" value={filters.campus} options={pilotCampuses} onChange={value => change("campus", value)} />}
        {!adminRange && <FilterSelect compact={compact} label="Subjects" value={filters.subject} options={options("course_code")} onChange={value => change("subject", value)} />}
        <FilterSelect compact={compact} label="Results" value={filters.result} options={["Present", "Late", "Absent"]} onChange={value => change("result", value)} />
        {!compact && <Popover><PopoverTrigger asChild><Button variant="outline" className="h-10"><SlidersHorizontal aria-hidden />More filters</Button></PopoverTrigger><PopoverContent className="space-y-3" align="end"><FilterSelect label="Campuses" value={filters.campus} options={options("campus")} onChange={value => change("campus", value)} /><FilterSelect label="Teachers" value={filters.teacher} options={options("teacher_name")} onChange={value => change("teacher", value)} /></PopoverContent></Popover>}
        {studentView && !adminRange && <DateRangePicker
          id={`${id}-date-range`}
          autoApply
          allowFuture
          className="h-8 w-72 max-w-full shrink-0 gap-1 px-2 pointer-coarse:min-h-11 [&_div]:gap-1"
          value={filters.from || filters.to ? { from: filters.from ? parseISO(filters.from) : undefined, to: filters.to ? parseISO(filters.to) : undefined } : undefined}
          onChange={range => {
            setFilters(old => ({ ...old, from: range?.from ? toDateKey(range.from) : "", to: range?.to ? toDateKey(range.to) : "" }))
            setPage(1)
          }}
        />}
        {adminRange && <AdminDateFilter range={adminRange} resetPage={() => setPage(1)} />}
      </div>
      {!compact && active.length > 0 && <div className="flex flex-wrap items-center gap-2">{active.map(key => <Button key={key} variant="secondary" size="sm" className="h-10 max-w-full rounded-full" onClick={() => key === "search" ? changeSearch([]) : change(key, "")} aria-label={`Remove ${labels[key]} filter`}><span className="truncate">{labels[key]}: {key === "search" ? filters.search.join(", ") : filters[key]}</span><X aria-hidden className="size-3" /></Button>)}<Button variant="ghost" className="h-10" onClick={() => { setFilters(emptySubjectFilters); setPage(1) }}>Clear all</Button></div>}
      {invalidRange && <p role="alert" className="text-sm text-destructive">From date must be on or before To date.</p>}
      <div className="overflow-hidden rounded-lg border">
        <Table><TableHeader><TableRow className="bg-muted/40">{([['date','Date / session'],['subject','Subject / teacher'],['student','Student'],['placement','Section / campus'],['result','Result']] as const).map(([column,label]) => <SortableHeader key={column} column={column} label={label} sort={sort} onSort={onSort} />)}<TableHead>RFID</TableHead></TableRow></TableHeader>
          <TableBody>{visible.map(row => <TableRow key={row.id}>
            <TableCell className="align-top tabular-nums"><div className="font-medium">{row.attendance_date}</div><div className="mt-1 text-xs text-muted-foreground">{formatClockTime(row.time_start)}–{formatClockTime(row.time_end)} PHT</div></TableCell>
            <TableCell className="max-w-64 whitespace-normal align-top"><div className="font-medium">{row.course_code}</div><div className="text-xs text-muted-foreground">{row.course_name}</div><div className="mt-1 text-xs text-muted-foreground">{row.teacher_name}</div></TableCell>
            <TableCell className="align-top"><div>{row.student_name}</div><div className="mt-1 text-xs text-muted-foreground">{row.student_number}</div></TableCell>
            <TableCell className="align-top"><div>{row.program_code} · {row.year_level}</div><div className="mt-1 text-xs text-muted-foreground">{row.section} · {row.campus}</div></TableCell>
            <TableCell className="align-top"><AttendanceStatusBadge status={row.attendance_status} /><div className="mt-1 text-xs text-muted-foreground">Teacher confirmed</div></TableCell>
            <TableCell className="align-top text-muted-foreground">— / —<div className="mt-1 max-w-32 whitespace-normal text-xs">Confirmation creates no RFID tap</div></TableCell>
          </TableRow>)}{visible.length === 0 && <TableRow><TableCell colSpan={6} className="h-32 whitespace-normal text-center text-muted-foreground">{rows.length ? "No matching confirmations. Change or clear the filters." : studentView ? "No teacher confirmations yet. This does not mean you are absent." : "No teacher confirmations yet. This does not mean students are absent."}</TableCell></TableRow>}</TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-muted-foreground" aria-live="polite">{filtered.length} confirmed student-session{filtered.length === 1 ? "" : "s"}{active.length ? " matching filters" : ""}. Details reflect confirmation time.</p><TablePagination page={currentPage} pageCount={pageCount} onPageChange={setPage} /></div>
    </CardContent>
  </Card>
}
