"use client"

import { eachDayOfInterval, format, parseISO } from "date-fns"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { TablePagination } from "@/components/DataTable"
import { TableDateRangeFilter, TableFilterSelect, TableSearch } from "@/components/TableFilters"
import { Label } from "@/components/ui/Label"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { Checkbox } from "@/components/ui/MotionCheckbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { toast } from "@/components/ui/ToastStore"
import { attendanceRangeError, toDateKey } from "@/features/attendance/Schema"
import { confirmSubjectAction } from "@/features/subject-attendance/Actions"
import { enrolledSubjectStudents, weekdayLabel, type SubjectAttendanceRow, type SubjectEnrollment, type SubjectSchedule, type SubjectStudent } from "@/features/subject-attendance/Model"
import { matchesAnySearchTag } from "@/lib/SearchTags"

interface SheetProps {
  schedules: SubjectSchedule[]
  students: SubjectStudent[]
  records: SubjectAttendanceRow[]
  enrollments: SubjectEnrollment[]
  from: string
  to: string
  today: string
}

const daysPerPage = 7
const numberColumn = "sticky left-0 z-10 w-28 min-w-28 max-w-28 bg-background text-right"
const nameColumn = "sticky left-28 z-10 w-36 min-w-36 max-w-36 whitespace-normal break-words border-r bg-background"

export function TeacherSubjectConsole({ schedules, students, records, enrollments, from, to, today }: SheetProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [selected, setSelected] = useState("")
  const [search, setSearch] = useState<string[]>([])
  const days = eachDayOfInterval({ start: parseISO(from), end: parseISO(to) })
  const [pagination, setPagination] = useState({ from, to, page: 1 })
  const page = pagination.from === from && pagination.to === to ? pagination.page : 1
  const pageStart = (page - 1) * daysPerPage
  const weekdays = new Set(days.map(day => day.getDay()))
  const available = schedules.filter(row => row.status === "active")
  const schedule = available.find(row => String(row.id) === selected) ?? available.find(row => weekdays.has(row.day_of_week)) ?? available[0]
  const dates = days.slice(pageStart, pageStart + daysPerPage).map(day => ({ date: toDateKey(day), label: format(day, "MMM d, yyyy"), isClassDay: day.getDay() === schedule?.day_of_week }))
  const roster = schedule ? enrolledSubjectStudents(students, enrollments, schedule.id) : []
  const filtered = roster.filter(student => matchesAnySearchTag(`${student.full_name} ${student.student_id}`, search))
  const results = new Map(records.filter(row => row.schedule_id === schedule?.id)
    .map(row => [`${row.student_id}:${row.attendance_date}`, row.attendance_status]))

  function confirm(student: SubjectStudent, date: string) {
    if (!schedule || pending || date > today) return
    startTransition(async () => {
      try {
        const result = await confirmSubjectAction({ scheduleId: schedule.id, studentId: student.id,
          date, status: "Present", expectedConfirmedAt: null })
        if (result.ok) toast.success(`${student.full_name} marked present.`)
        else toast.error(result.message)
        router.refresh()
      } catch { toast.error("Could not confirm attendance. Refresh and try again.") }
    })
  }

  return <section aria-label="Attendance sheet" className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-end gap-4">
      <div className="space-y-1"><Label htmlFor="subject-range">Date range</Label>
        <TableDateRangeFilter id="subject-range" resetOnSelect value={{ from: parseISO(from), to: parseISO(to) }}
          onApply={range => {
            if (!range?.from || !range.to) return
            const error = attendanceRangeError(range.from, range.to)
            if (error) { toast.error(error); return }
            const query = new URLSearchParams({ from: toDateKey(range.from), to: toDateKey(range.to) })
            startTransition(() => router.push(`/teacher/attendance/confirm?${query}`, { scroll: false }))
          }} /></div>
      <div className="w-80 max-w-full space-y-1"><Label htmlFor="subject-schedule">Scheduled subject</Label>
        <Select value={schedule ? String(schedule.id) : undefined} disabled={pending || !schedule} onValueChange={setSelected}>
          <TableFilterSelect id="subject-schedule" className="w-full" aria-label="Scheduled subject"><SelectValue placeholder="No scheduled subject" /></TableFilterSelect>
          <SelectContent>
            {available.map(row => <SelectItem key={row.id} value={String(row.id)}>{row.course?.course_code} · {row.section} · {row.campus} · {weekdayLabel(row.day_of_week)} {row.time_start}–{row.time_end}</SelectItem>)}
          </SelectContent>
        </Select></div>
    </div>
    {schedule ? <>
      <TableSearch label="Search students in this subject" value={search} onValueChange={setSearch} placeholder="Search student name or number" />
      <p className="text-sm text-muted-foreground">Check a class date to mark a student present. Empty boxes are unconfirmed.</p>
      <div className="overflow-hidden rounded-md border">
        <Table aria-label="Subject attendance sheet" className="min-w-[72rem] table-fixed"><TableHeader><TableRow>
          <TableHead scope="col" className={numberColumn}>Student number</TableHead>
          <TableHead scope="col" className={nameColumn}>Student name</TableHead>
          {dates.map(({ date, label }) => <TableHead key={date} scope="col" className="border-r text-center">{label}</TableHead>)}
        </TableRow></TableHeader><TableBody>
          {filtered.map(student => <TableRow key={student.id} className="h-18">
            <TableCell className={numberColumn}>{student.student_id}</TableCell>
            <TableCell className={nameColumn}><div className="max-h-14 overflow-auto" title={student.full_name}>{student.full_name}</div></TableCell>
            {dates.map(({ date, isClassDay }) => {
              const status = results.get(`${student.id}:${date}`)
              if (!status && !isClassDay) return <TableCell key={date} className="border-r text-center text-muted-foreground">No class</TableCell>
              return <TableCell key={date} className="border-r p-0 text-center">
                {status && status !== "Present" ? status : <Checkbox checked={status === "Present"}
                  aria-label={`Present: ${student.full_name}, ${date}`} className="size-11 justify-center align-middle"
                  disabled={pending || date > today || Boolean(status)} onCheckedChange={() => confirm(student, date)} />}
              </TableCell>
            })}
          </TableRow>)}
        </TableBody></Table>
      </div>
      {days.length >= daysPerPage && <TablePagination showSinglePage page={page} pageCount={Math.ceil(days.length / daysPerPage)}
        onPageChange={page => setPagination({ from, to, page })} />}
      {!filtered.length && <p className="text-sm">{roster.length ? "No matching students. Change your search." : "No active students enrolled. Ask an administrator to update enrollment."}</p>}
    </> : <p className="text-sm">No active subject schedules assigned.</p>}
    {pending && <p role="status" className="text-sm text-muted-foreground">Updating attendance sheet…</p>}
  </section>
}
