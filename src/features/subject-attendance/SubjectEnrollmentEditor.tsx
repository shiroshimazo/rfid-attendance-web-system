"use client"

import { TableFilterSelect, TableSearch } from "@/components/TableFilters"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { gooeyToast } from "@/components/ui/GoeyToaster"
import { Button } from "@/components/ui/Button"
import { StudentEnrollmentDirectory } from "./StudentEnrollmentDirectory"
import { Label } from "@/components/ui/Label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { TablePagination } from "@/components/DataTable"
import { saveSubjectEnrollmentAction } from "@/features/subject-attendance/Actions"
import { enrolledSubjectStudents, weekdayLabel, type SubjectEnrollment, type SubjectSchedule, type SubjectStudent } from "@/features/subject-attendance/Model"
import { matchesAnySearchTag } from "@/lib/SearchTags"

export function SubjectEnrollmentEditor({ schedules, students, enrollments }: {
  schedules: SubjectSchedule[]; students: SubjectStudent[]; enrollments: SubjectEnrollment[]
}) {
  const [mode, setMode] = useState("student")
  const [selected, setSelected] = useState("")
  const schedule = schedules.find(row => String(row.id) === selected && row.status === "active")
  return <Card>
    <CardHeader>
      <CardTitle>Student subject enrollment</CardTitle>
      <CardDescription>Choose students for each subject session. Students appear on the teacherâ€™s attendance sheet without RFID taps. New sessions have no enrolled students.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <Label htmlFor="enrollment-mode">Manage enrollment by</Label>
      <Select value={mode} onValueChange={setMode}>
        <TableFilterSelect id="enrollment-mode" className="w-80"><SelectValue /></TableFilterSelect>
        <SelectContent>
          <SelectItem value="student">Student</SelectItem>
          <SelectItem value="session">Subject session</SelectItem>
        </SelectContent>
      </Select>
      {mode === "student" ? <StudentEnrollmentDirectory students={students} schedules={schedules} enrollments={enrollments} /> : <>
      <Label htmlFor="enrollment-schedule">Subject session</Label>
      <Select value={selected || "none"} onValueChange={setSelected}>
        <TableFilterSelect id="enrollment-schedule" className="w-80"><SelectValue /></TableFilterSelect>
        <SelectContent>
        <SelectItem value="none">Select a subject session</SelectItem>
        {schedules.filter(row => row.status === "active").map(row => <SelectItem key={row.id} value={String(row.id)}>
          {row.course?.course_code} Â· {row.teacher?.full_name} Â· {row.section} Â· {row.campus} Â· {weekdayLabel(row.day_of_week)} Â· {row.time_start}
        </SelectItem>)}
      </SelectContent>
      </Select>
      {schedule ? <EnrollmentForm key={`${schedule.id}:${schedule.roster_version}`} schedule={schedule} students={students} enrollments={enrollments} />
        : <p className="text-sm text-muted-foreground">Select a subject session to manage enrollment.</p>}
      </>}
    </CardContent>
  </Card>
}

function EnrollmentForm({ schedule, students, enrollments }: {
  schedule: SubjectSchedule; students: SubjectStudent[]; enrollments: SubjectEnrollment[]
}) {
  const router = useRouter()
  const [selected, setSelected] = useState(() => new Set(enrolledSubjectStudents(students, enrollments, schedule.id).map(row => row.id)))
  const [search, setSearch] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pending, startTransition] = useTransition()
  const filtered = students.filter(row => matchesAnySearchTag(`${row.full_name} ${row.student_id} ${row.year_level} ${row.section} ${row.campus}`, search))
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10))
  const currentPage = Math.min(page, pageCount)

  function save() {
    startTransition(async () => {
      try {
        const result = await saveSubjectEnrollmentAction({ scheduleId: schedule.id, studentIds: [...selected], expectedVersion: schedule.roster_version })
        if (result.ok) gooeyToast.success(result.message)
        else gooeyToast.error(result.message)
        router.refresh()
      } catch { gooeyToast.error("Could not save enrollment. Refresh and try again.") }
    })
  }

  return <div className="space-y-4">
    <p className="text-sm tabular-nums" aria-live="polite">{selected.size} students selected. Removing students keeps their attendance history.</p>
    <TableSearch label="Search students for enrollment" value={search} onValueChange={value => { setSearch(value); setPage(1) }} placeholder="Name, ID, section, or campus" />
    <div className="overflow-x-auto rounded-lg border">
      <Table aria-label="Student subject enrollment">
        <TableHeader><TableRow><TableHead>Enrolled</TableHead><TableHead>Student</TableHead><TableHead>Current class</TableHead></TableRow></TableHeader>
        <TableBody>{filtered.slice((currentPage - 1) * 10, currentPage * 10).map(student => <TableRow key={student.id}>
          <TableCell><label className="flex min-h-10 min-w-10 items-center justify-center">
            <input type="checkbox" className="size-4 accent-primary" aria-label={`Enroll ${student.full_name} (${student.student_id})`} checked={selected.has(student.id)} disabled={pending} onChange={e => {
              const checked = e.target.checked
              setSelected(old => { const next = new Set(old); if (checked) next.add(student.id); else next.delete(student.id); return next })
            }} />
          </label></TableCell>
          <TableCell>{student.full_name}<br /><span className="text-xs text-muted-foreground">{student.student_id}</span></TableCell>
          <TableCell>{student.year_level} Â· {student.section}<br />{student.campus}</TableCell>
        </TableRow>)}
        {!filtered.length && <TableRow><TableCell colSpan={3}>No matching active students.</TableCell></TableRow>}</TableBody>
      </Table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button disabled={pending} onClick={save}>{pending ? "Saving enrollmentâ€¦" : "Save enrollment"}</Button>
      <TablePagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
    </div>
  </div>
}
