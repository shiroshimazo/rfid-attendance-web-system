import { DataErrorCard } from "@/components/DataErrorCard"
import { requireCurrentAccount, requireRole } from "@/features/auth/Server"
import { schoolDateKey } from "@/lib/SchoolTime"
import { latestSubjectDate } from "@/features/subject-attendance/Model"
import { fetchStudentIdByAuthUserId, fetchSubjectAttendance, fetchSubjectAssignments, fetchSubjectEnrollments, fetchSubjectRfidEvidence, fetchSubjectSchedules, fetchSubjectSchedulesForTeacher, fetchSubjectStudents } from "@/services/attendance/SubjectAttendance"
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

export async function TeacherSubjectPanel({ date, automaticDate = false }: { date: string; automaticDate?: boolean }) {
  const account = await requireRole("teacher")
  let data
  try {
    // Resolve this teacher's schedules first, then scope every follow-up
    // read to those schedules and their enrolled students in the database.
    const schedulesRead = fetchSubjectSchedulesForTeacher(account.id)
    const scheduleIdsRead = schedulesRead.then(rows => rows.map(row => row.id))
    const enrollmentsRead = scheduleIdsRead.then(ids => fetchSubjectEnrollments(ids))
    const enrolledStudentIdsRead = enrollmentsRead.then(rows => [...new Set(rows.map(row => row.student_id))])
    const dayRead = automaticDate ? schedulesRead.then(rows => latestSubjectDate(rows, date)) : Promise.resolve(date)
    const [schedules, students, enrollments, day, records, evidence] = await Promise.all([
      schedulesRead,
      enrolledStudentIdsRead.then(ids => fetchSubjectStudents(ids)),
      enrollmentsRead,
      dayRead,
      Promise.all([dayRead, scheduleIdsRead]).then(([day, ids]) => fetchSubjectAttendance({ from: day, to: day, scheduleIds: ids })),
      Promise.all([dayRead, enrolledStudentIdsRead]).then(([day, ids]) => fetchSubjectRfidEvidence(day, ids)).catch(() => null),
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
