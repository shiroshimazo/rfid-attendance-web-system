import { DataErrorCard } from "@/components/DataErrorCard"
import { requireCurrentAccount, requireRole } from "@/features/auth/Server"
import { schoolDateKey } from "@/lib/SchoolTime"
import { latestSubjectDate } from "@/features/subject-attendance/Model"
import { fetchStudentIdByAuthUserId, fetchSubjectAttendance, fetchSubjectAssignments, fetchSubjectEnrollments, fetchSubjectSchedules, fetchSubjectSchedulesForTeacher, fetchSubjectStudents } from "@/services/attendance/SubjectAttendance"
import { SubjectRecords } from "@/features/subject-attendance/SubjectRecords"
import { StudentSubjectHistory } from "@/features/subject-attendance/StudentSubjectHistory"
import { TeacherSubjectConsole } from "@/features/subject-attendance/TeacherSubjectConsole"
import { SubjectSchedulesEditor } from "@/features/subject-attendance/SubjectSchedulesEditor"
import { SubjectEnrollmentEditor } from "@/features/subject-attendance/SubjectEnrollmentEditor"

function errorPanel(error: unknown) {
  // Keep technical details in the server log; show a generic message to users.
  console.error("Subject attendance load failed", error instanceof Error ? error.message : "Unknown error")
  return <DataErrorCard title="Subject attendance could not be loaded" message="Could not load subject attendance. Refresh and try again." />
}

export async function SubjectHistoryPanel({ from, to, summaryOnly = false }: { from?: string; to?: string; summaryOnly?: boolean }) {
  const account = await requireCurrentAccount()
  let rows
  try {
    if (account.role === "teacher") {
      // Scope history to this teacher's schedules in the database, not by
      // scanning every visible row and filtering later.
      const schedules = await fetchSubjectSchedulesForTeacher(account.id)
      rows = await fetchSubjectAttendance({ from, to, scheduleIds: schedules.map(row => row.id) })
    } else if (account.role === "student") {
      const studentId = await fetchStudentIdByAuthUserId(account.id)
      rows = studentId === null ? [] : await fetchSubjectAttendance({ from, to, studentId })
    } else {
      rows = await fetchSubjectAttendance({ from, to })
    }
  }
  catch (error) { return errorPanel(error) }
  if (!summaryOnly) {
    const adminRange = account.role === "admin" && from && to
    const serverRange = adminRange
      ? { from, to, fromParam: "subjectFrom", toParam: "subjectTo" }
      : account.role === "teacher" && from && to
        ? { from, to, fromParam: "from", toParam: "to" }
        : undefined
    return <StudentSubjectHistory adminView={Boolean(adminRange)} rows={rows} serverRange={serverRange} studentView={account.role === "student"} />
  }
  return <SubjectRecords rows={rows} summaryOnly={summaryOnly} />
}

export async function TeacherSubjectPanel({ range, automaticDate }: { range: { from: string; to: string }; automaticDate: boolean }) {
  const account = await requireRole("teacher")
  const today = schoolDateKey(new Date())
  try {
    const schedules = await fetchSubjectSchedulesForTeacher(account.id)
    const scheduleIds = schedules.filter(row => row.status === "active").map(row => row.id)
    const latest = automaticDate ? latestSubjectDate(schedules, today) : undefined
    const from = latest ?? range.from
    const to = latest ?? range.to
    const roster = fetchSubjectEnrollments(scheduleIds)
    const [enrollments, students, records] = await Promise.all([
      roster,
      roster.then(rows => fetchSubjectStudents([...new Set(rows.map(row => row.student_id))])),
      fetchSubjectAttendance({ from, to, scheduleIds }),
    ])
    return <TeacherSubjectConsole schedules={schedules} students={students} enrollments={enrollments}
      records={records} from={from} to={to} today={today} />
  } catch (error) { return errorPanel(error) }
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
