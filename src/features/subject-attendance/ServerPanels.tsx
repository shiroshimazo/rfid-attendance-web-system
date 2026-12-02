import { DataErrorCard } from "@/components/DataErrorCard"
import { requireCurrentAccount, requireRole } from "@/features/auth/Server"
import { schoolDateKey } from "@/lib/SchoolTime"
import { latestSubjectDate } from "@/features/subject-attendance/Model"
import { fetchSubjectAttendance, fetchSubjectAssignments, fetchSubjectEnrollments, fetchSubjectRfidEvidence, fetchSubjectSchedules, fetchSubjectStudents } from "@/services/attendance/SubjectAttendance"
import { SubjectRecords } from "@/features/subject-attendance/SubjectRecords"
import { StudentSubjectHistory } from "@/features/subject-attendance/StudentSubjectHistory"
import { TeacherSubjectConsole } from "@/features/subject-attendance/TeacherSubjectConsole"
import { SubjectSchedulesEditor } from "@/features/subject-attendance/SubjectSchedulesEditor"
import { SubjectEnrollmentEditor } from "@/features/subject-attendance/SubjectEnrollmentEditor"

function errorPanel(error: unknown) {
  return <DataErrorCard title="Subject attendance could not be loaded" message={error instanceof Error ? error.message : "Could not load subject attendance. Refresh and try again."} />
}

export async function SubjectHistoryPanel({ from, to, summaryOnly = false }: { from?: string; to?: string; summaryOnly?: boolean }) {
  const account = await requireCurrentAccount()
  let rows
  try { rows = await fetchSubjectAttendance({ from, to }) }
  catch (error) { return errorPanel(error) }
  if (!summaryOnly) return <StudentSubjectHistory adminRange={account.role === "admin" && from && to ? { from, to } : undefined} rows={rows} studentView={account.role === "student"} />
  return <SubjectRecords rows={rows} summaryOnly={summaryOnly} />
}

export async function TeacherSubjectPanel({ date, automaticDate = false }: { date: string; automaticDate?: boolean }) {
  await requireRole("teacher")
  let data
  try {
    const schedulesRead = fetchSubjectSchedules()
    const dayRead = automaticDate ? schedulesRead.then(rows => latestSubjectDate(rows, date)) : Promise.resolve(date)
    const [schedules, students, enrollments, day, records, evidence] = await Promise.all([
      schedulesRead,
      fetchSubjectStudents(),
      fetchSubjectEnrollments(),
      dayRead,
      dayRead.then(day => fetchSubjectAttendance({ from: day, to: day })),
      dayRead.then(day => fetchSubjectRfidEvidence(day).catch(() => null)),
    ])
    data = { schedules, students, enrollments, day, records, evidence }
  } catch (error) { return errorPanel(error) }
  const { schedules, students, enrollments, day, records, evidence } = data
  return <TeacherSubjectConsole schedules={schedules} students={students} records={records} enrollments={enrollments} evidence={evidence} date={day} today={schoolDateKey(new Date())} />
}

export async function AdminSubjectSchedulesPanel() {
  await requireRole("admin")
  let data
  try {
    data = await Promise.all([fetchSubjectAssignments(), fetchSubjectSchedules()])
  } catch (error) { return errorPanel(error) }
  const [assignments, schedules] = data
  return <SubjectSchedulesEditor assignments={assignments} schedules={schedules} />
}

export async function AdminSubjectEnrollmentPanel() {
  await requireRole("admin")
  let data
  try {
    data = await Promise.all([fetchSubjectSchedules(), fetchSubjectStudents(), fetchSubjectEnrollments()])
  } catch (error) { return errorPanel(error) }
  const [schedules, students, enrollments] = data
  return <SubjectEnrollmentEditor schedules={schedules} students={students} enrollments={enrollments} />
}
