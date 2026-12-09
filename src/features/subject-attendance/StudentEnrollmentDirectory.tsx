"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { TablePagination } from "@/components/DataTable"
import { TableFilterSelect, TableSearch } from "@/components/TableFilters"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { Button } from "@/components/ui/Button"
import { gooeyToast } from "@/components/ui/GoeyToaster"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { matchesAnySearchTag } from "@/lib/SearchTags"
import { saveStudentSubjectsAction } from "./Actions"
import { weekdayLabel, type SubjectEnrollment, type SubjectSchedule, type SubjectStudent } from "./Model"

type DirectoryProps = { students: SubjectStudent[]; schedules: SubjectSchedule[]; enrollments: SubjectEnrollment[] }
const pageSize = 10
const placementFilters = [["year_level", "Year"], ["section", "Section"], ["campus", "Campus"]] as const

export function StudentEnrollmentDirectory({ students, schedules, enrollments }: DirectoryProps) {
  const [studentId, setStudentId] = useState<number | null>(null)
  const [search, setSearch] = useState<string[]>([])
  const [filters, setFilters] = useState({ year_level: "", section: "", campus: "" })
  const [page, setPage] = useState(1)
  const active = schedules.filter(row => row.status === "active")
  const activeIds = new Set(active.map(row => row.id))
  const memberships = enrollments.filter(row => row.active && activeIds.has(row.schedule_id))
  const student = students.find(row => row.id === studentId)
  if (student) return <StudentSubjects key={student.id} student={student} schedules={active}
    enrolledIds={memberships.filter(row => row.student_id === student.id).map(row => row.schedule_id)}
    onClose={() => setStudentId(null)} />

  const counts = new Map<number, number>()
  for (const row of memberships) counts.set(row.student_id, (counts.get(row.student_id) ?? 0) + 1)
  const filtered = students.filter(row => matchesAnySearchTag(`${row.full_name} ${row.student_id}`, search)
    && placementFilters.every(([field]) => !filters[field] || row[field] === filters[field]))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  return <div className="space-y-4">
    <TableSearch label="Search students" placeholder="Student name or ID" value={search}
      onValueChange={value => { setSearch(value); setPage(1) }} />
    <div className="flex flex-wrap gap-3">{placementFilters.map(([field, label]) =>
      <div key={field} className="grid gap-1 text-sm">
        <label htmlFor={`enrollment-${field}`}>{label}</label>
        <Select value={filters[field] ? `value:${filters[field]}` : "all"} onValueChange={value => {
          setFilters({ ...filters, [field]: value === "all" ? "" : value.slice("value:".length) })
          setPage(1)
        }}>
          <TableFilterSelect id={`enrollment-${field}`} className="w-80"><SelectValue /></TableFilterSelect>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {[...new Set(students.map(row => row[field]))].filter(Boolean).sort().map(value =>
              <SelectItem key={value} value={`value:${value}`}>{value}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>)}</div>
    <Table aria-label="Students and enrolled sessions">
      <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Year / section</TableHead><TableHead>Campus</TableHead>
        <TableHead className="text-right">Enrolled sessions</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
      <TableBody>{filtered.slice((current - 1) * pageSize, current * pageSize).map(row =>
        <TableRow key={row.id}><TableCell>{row.full_name}<br />{row.student_id}</TableCell><TableCell>{row.year_level} · {row.section}</TableCell>
          <TableCell>{row.campus}</TableCell><TableCell className="text-right tabular-nums">{counts.get(row.id) ?? 0}</TableCell>
          <TableCell><Button variant="outline" aria-label={`Manage subjects for ${row.full_name}`} onClick={() => setStudentId(row.id)}>Manage subjects</Button></TableCell>
        </TableRow>)}
        {!filtered.length && <TableRow><TableCell colSpan={5}>No matching students.</TableCell></TableRow>}
      </TableBody>
    </Table>
    <TablePagination page={current} pageCount={pageCount} onPageChange={setPage} />
  </div>
}

function StudentSubjects({ student, schedules, enrolledIds, onClose }: {
  student: SubjectStudent; schedules: SubjectSchedule[]; enrolledIds: number[]; onClose: () => void
}) {
  const router = useRouter()
  const [initial] = useState(() => new Set(enrolledIds))
  const [sessions] = useState(() => [...schedules].sort((a, b) => Number(initial.has(b.id)) - Number(initial.has(a.id))))
  const [selected, setSelected] = useState(initial)
  const [search, setSearch] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pending, startTransition] = useTransition()
  const filtered = sessions.filter(row => matchesAnySearchTag(
    `${row.course?.course_code ?? ""} ${row.course?.course_name ?? ""} ${row.teacher?.full_name ?? ""}`, search))
  const changes = sessions.filter(row => initial.has(row.id) !== selected.has(row.id)).map(row => ({
    scheduleId: row.id, expectedVersion: row.roster_version, enrolled: selected.has(row.id),
  }))
  const added = changes.filter(row => row.enrolled).length
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  function save() {
    startTransition(async () => {
      try {
        const result = await saveStudentSubjectsAction({ studentId: student.id, changes })
        if (result.ok) { gooeyToast.success(result.message); onClose() }
        else gooeyToast.error(result.message)
        router.refresh()
      } catch { gooeyToast.error("Could not save subjects. Try again.") }
    })
  }
  return <div className="space-y-4">
    <Button variant="outline" disabled={pending} onClick={onClose}>Back to students</Button>
    <h2 className="text-xl font-semibold">{student.full_name} · {student.student_id}</h2>
    <TableSearch label="Search subject sessions" placeholder="Subject code, title, or teacher" value={search}
      onValueChange={value => { setSearch(value); setPage(1) }} />
    <Table aria-label="Subject sessions">
      <TableHeader><TableRow>{["Enrolled", "Subject", "Teacher", "Section / campus", "Meets"].map(label =>
        <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{filtered.slice((page - 1) * pageSize, page * pageSize).map(row =>
        <TableRow key={row.id}><TableCell><label className="flex size-11 items-center justify-center">
          <input type="checkbox" disabled={pending} checked={selected.has(row.id)}
            aria-label={`${row.course?.course_code}, ${row.section}, ${row.campus}, ${weekdayLabel(row.day_of_week)} ${row.time_start}`}
            onChange={event => {
              const next = new Set(selected)
              if (event.target.checked) next.add(row.id)
              else next.delete(row.id)
              setSelected(next)
            }} /></label></TableCell>
          <TableCell>{row.course?.course_code}<br />{row.course?.course_name}</TableCell><TableCell>{row.teacher?.full_name ?? "—"}</TableCell>
          <TableCell>{row.section} · {row.campus}</TableCell><TableCell>{weekdayLabel(row.day_of_week)} · {row.time_start.slice(0, 5)}–{row.time_end.slice(0, 5)}</TableCell>
        </TableRow>)}
        {!filtered.length && <TableRow><TableCell colSpan={5}>No matching subject sessions.</TableCell></TableRow>}
      </TableBody>
    </Table>
    <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
    <div className="flex flex-wrap items-center gap-3">
      <span aria-live="polite">{added} to add · {changes.length - added} to remove</span>
      <Button disabled={pending || !changes.length} onClick={save}>{pending ? "Saving…" : "Save changes"}</Button>
    </div>
  </div>
}
