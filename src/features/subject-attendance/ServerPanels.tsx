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
  return <DataErrorCard title="Subject attendance could not be loaded" message={error instanceof Error ? error.message : "Apply the P05 subject-attendance migration, then refresh."} />
}

export async function SubjectHistoryPanel({ from, to, summaryOnly = false }: { from?: string; to?: string; summaryOnly?: boolean }) {
  const account = await requireCurrentAccount()
  let rows
  try { rows = await fetchSubjectAttendance({ from, to }) }
  catch (error) { return errorPanel(error) }
  if (!summaryOnly) return <StudentSubjectHistory rows={rows} studentView={account.role === "student"} />
  return <SubjectRecords rows={rows} summaryOnly={summaryOnly} />
}

export async function TeacherSubjectPanel({ date, automaticDate = false }: { date: string; automaticDate?: boolean }) {
  await requireRole("teacher")
  let data
  try {
    const schedules = await fetchSubjectSchedules()
    if (automaticDate) date = latestSubjectDate(schedules, date)
    const [students, records, enrollments] = await Promise.all([fetchSubjectStudents(), fetchSubjectAttendance({ from: date, to: date }), fetchSubjectEnrollments()])
    data = [schedules, students, records, enrollments] as const
  } catch (error) { return errorPanel(error) }
  const [schedules, students, records, enrollments] = data
  // RFID failure must not prevent a teacher from marking the class roster.
  let evidence
  try { evidence = await fetchSubjectRfidEvidence(date) } catch { evidence = null }
  return <TeacherSubjectConsole schedules={schedules} students={students} records={records} enrollments={enrollments} evidence={evidence} date={date} today={schoolDateKey(new Date())} />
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
