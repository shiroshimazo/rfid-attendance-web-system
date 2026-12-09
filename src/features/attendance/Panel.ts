import { eachDayOfInterval, parseISO, subDays } from "date-fns"
import { createCalendarAttendanceResolver, type CalendarAttendanceInputs } from "@/features/calendar/AttendanceState"
import { fetchCalendarAttendanceState } from "@/services/calendar/AttendanceState"
import type { AttendanceDisplayStatus } from "@/features/attendance/Status"
import { attendanceRangeError, recordStatus, toDateKey } from "@/features/attendance/Schema"
import type { ProgramOption } from "@/features/teachers/Directory"
import {
  fetchAttendancePanelSnapshot,
  type AttendancePanelQuery,
  type AttendancePanelSnapshot,
} from "@/services/attendance/Panel"

export * from "@/features/attendance/Schema"
export type { AttendancePanelSnapshot, ProgramOption }

export interface AttendancePanelKpis {
  totalStudents: number
  /** Present includes late arrivals; both mean the student tapped in. */
  present: number
  late: number
  /** Stored absences only; a student with no record yet is not one. */
  absent: number
  /** Students with no record for the date, who may still tap in. */
  noRecord: number
  noClasses: number
  onlineManual: number
  expectedStudents: number
}

export interface AttendancePanelKpiPoint {
  date: string
  kpis: AttendancePanelKpis
}

export interface AttendancePanelRow {
  date: string
  id: number
  studentId: string
  name: string
  programCode: string
  programName: string
  yearLevel: string
  section: string
  campus: string
  status: AttendanceDisplayStatus
  timeIn: string | null
  timeOut: string | null
}

export interface AttendancePanelOptions {
  programs: ProgramOption[]
  yearLevels: string[]
  sections: string[]
}

export interface AttendancePanelData {
  date: string
  query: AttendancePanelQuery
  kpis: AttendancePanelKpis
  kpiHistory: AttendancePanelKpiPoint[]
  rows: AttendancePanelRow[]
  cohortSize: number
  options: AttendancePanelOptions
  hasStudents: boolean
}

function isAttended(status: AttendanceDisplayStatus) {
  return status === "Present" || status === "Late"
}

function distinctSorted(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, undefined, { numeric: true })
  )
}

function summarizePanelRows(rows: AttendancePanelRow[]): AttendancePanelKpis {
  const counts = new Map<AttendanceDisplayStatus, number>()
  for (const { status } of rows) {
    counts.set(status, (counts.get(status) ?? 0) + 1)
  }
  const late = counts.get("Late") ?? 0
  const noClasses = counts.get("NoClasses") ?? 0
  const onlineManual = counts.get("OnlineManual") ?? 0
  return {
    totalStudents: rows.length,
    present: (counts.get("Present") ?? 0) + late,
    late,
    absent: counts.get("Absent") ?? 0,
    noRecord: counts.get("NoRecord") ?? 0,
    noClasses,
    onlineManual,
    expectedStudents: rows.length - noClasses - onlineManual,
  }
}

const kpiHistoryDays = 30

function getPanelDates(date: string, fromDate = date) {
  const historyStart = toDateKey(subDays(parseISO(date), kpiHistoryDays - 1))
  return { historyStart, readStart: fromDate < historyStart ? fromDate : historyStart }
}

export function buildAttendancePanelData(
  snapshot: AttendancePanelSnapshot,
  date: string,
  calendar?: CalendarAttendanceInputs,
): AttendancePanelData {
  const { query, students, attendance, programs, placements } = snapshot
  const resolve = createCalendarAttendanceResolver({ today: calendar?.today ?? date, effectiveDays: calendar?.effectiveDays ?? [], marks: calendar?.marks ?? [] })

  const records = new Map(attendance.map(record => [`${record.attendance_date}:${record.student_id}`, record]))
  const tableStart = query.fromDate ?? date
  const { historyStart, readStart } = getPanelDates(date, tableStart)
  const days = eachDayOfInterval({ start: parseISO(readStart), end: parseISO(date) }).map(toDateKey)
  const kpiHistory: AttendancePanelKpiPoint[] = []
  const rows = days.reverse().flatMap(day => {
    const dailyRows = students.map((student): AttendancePanelRow => {
      const record = records.get(`${day}:${student.id}`)
      const state = resolve(student.id, student.campus, day)

      return {
        date: day,
        id: student.id,
        studentId: student.student_id,
        name: student.full_name,
        programCode: student.program?.program_code ?? "—",
        programName: student.program?.program_name ?? "Unknown program",
        yearLevel: student.year_level,
        section: student.section,
        campus: state.campus,
        status: state.status !== "Normal" ? state.status : record ? recordStatus(record.attendance_status) : "NoRecord",
        timeIn: record?.time_in ?? null,
        timeOut: record?.time_out ?? null,
      }
    })
    if (day >= historyStart) kpiHistory.push({ date: day, kpis: summarizePanelRows(dailyRows) })
    return day >= tableStart ? dailyRows : []
  })
  const kpis = kpiHistory.find(point => point.date === date)?.kpis ?? summarizePanelRows([])

  return {
    date,
    query: { ...query, date },
    kpis,
    kpiHistory: kpiHistory.reverse(),
    rows:
      query.status === "all"
        ? rows
        : rows.filter((row) =>
            query.status === "Attended" ? isAttended(row.status) : row.status === query.status
          ),
    cohortSize: kpis.totalStudents,
    options: {
      programs: programs.map((program) => ({
        id: program.id,
        code: program.program_code,
        name: program.program_name,
        department: program.department,
      })),
      yearLevels: distinctSorted(
        placements.map((placement) => placement.year_level)
      ),
      sections: distinctSorted(
        placements.map((placement) => placement.section)
      ),
    },
    hasStudents: placements.length > 0,
  }
}

export async function getAttendancePanelData(
  query: AttendancePanelQuery,
  now = new Date(),
): Promise<AttendancePanelData> {
  const from = query.fromDate ?? query.date
  const rangeError = attendanceRangeError(parseISO(from), parseISO(query.date))
  if (rangeError) throw new Error(rangeError)
  const { readStart } = getPanelDates(query.date, from)
  const [snapshot, calendar] = await Promise.all([
    fetchAttendancePanelSnapshot(query, readStart),
    fetchCalendarAttendanceState(readStart, query.date, now),
  ])
  return buildAttendancePanelData(snapshot, query.date, calendar)
}
