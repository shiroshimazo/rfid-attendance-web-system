import { eachDayOfInterval, format, parseISO, subDays } from "date-fns"

import type { DashboardKpis } from "@/features/attendance/Dashboard"
import { isAttendanceStatus } from "@/features/attendance/Schema"
import { summarizeCalendarAttendance, type CalendarAttendanceResolver } from "@/features/calendar/AttendanceState"
import { schoolDateKey } from "@/lib/SchoolTime"
import type { AttendanceRow, StudentRow } from "@/services/attendance/Dashboard"

export interface DashboardKpiPoint extends DashboardKpis {
  date: string
}

const historyDays = 30

export function buildDashboardKpis(
  students: StudentRow[], records: AttendanceRow[], date: string,
  resolve: CalendarAttendanceResolver,
): DashboardKpis {
  const byStudent = new Map(records.map(record => [record.student_id, record]))
  const counts = summarizeCalendarAttendance(students.map(student => ({
    student_id: student.id, campus: student.campus, attendance_date: date,
    attendance_status: byStudent.get(student.id)?.attendance_status,
  })), resolve)
  const studentIds = new Set(students.map(student => student.id))
  const currentRecords = records.filter(record => studentIds.has(record.student_id) && isAttendanceStatus(record.attendance_status))

  return {
    totalStudents: students.length,
    presentToday: counts.present,
    expectedStudents: counts.expectedStudentDays,
    lateToday: counts.late,
    absentToday: counts.absent,
    attendanceRate: counts.rate,
    rfidTapsToday: currentRecords.length + currentRecords.filter(record => record.time_out).length,
  }
}

export function buildDashboardKpiHistory(
  students: StudentRow[], attendance: AttendanceRow[], today: string,
  resolve: CalendarAttendanceResolver,
): DashboardKpiPoint[] {
  const end = parseISO(today)
  const registrations = new Map(students.map(student => [student.id, schoolDateKey(new Date(student.created_at))]))
  const firstRegistration = [...registrations.values()].reduce((first, date) => date < first ? date : first, today)
  const windowStart = format(subDays(end, historyDays - 1), "yyyy-MM-dd")
  const start = parseISO(firstRegistration > windowStart ? firstRegistration : windowStart)
  const dates = eachDayOfInterval({ start, end })
  const byDate = new Map<string, AttendanceRow[]>()
  for (const record of attendance) {
    const records = byDate.get(record.attendance_date) ?? []
    records.push(record)
    byDate.set(record.attendance_date, records)
  }
  // History describes today's active roster, not past activation/archive changes.
  return dates.map(day => {
    const date = format(day, "yyyy-MM-dd")
    const roster = students.filter(student => registrations.get(student.id)! <= date)
    return { date, ...buildDashboardKpis(roster, byDate.get(date) ?? [], date, resolve) }
  })
}
