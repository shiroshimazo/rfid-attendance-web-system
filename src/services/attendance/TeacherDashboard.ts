import type {
  AttendanceStatus,
  RfidCardStatus,
} from "@/services/attendance/Dashboard"
import { fetchAllRows, fetchRowsForStudentIds } from "@/services/supabase/Pagination"
import { createServerSupabaseClient } from "@/services/supabase/Server"

export type { AttendanceStatus, RfidCardStatus }

export interface TeacherAssignmentRow {
  program_id: number
  year_level: string | null
  section: string | null
  campus: string | null
  status: string
}

export interface TeacherStudentRow {
  id: number
  student_id: string
  full_name: string
  year_level: string
  section: string
  campus: string
  program_id: number
}

export interface TeacherAttendanceRow {
  student_id: number
  attendance_date: string
  time_in: string
  time_out: string | null
  attendance_status: string
}

export interface TeacherRfidCardRow {
  student_id: number
  card_status: RfidCardStatus
}

export interface TeacherDashboardSnapshot {
  /** Active students matching at least one active assignment. */
  students: TeacherStudentRow[]
  /** Records in range, scoped to assigned students only. */
  attendance: TeacherAttendanceRow[]
  /** Cards scoped to assigned students only. */
  cards: TeacherRfidCardRow[]
}

export interface TeacherDashboardSnapshotInput {
  /** Auth user id; resolved to `teachers.id` via `teachers.user_id`. */
  authUserId: string
  /** Inclusive `yyyy-MM-dd` lower bound for attendance history. */
  fromDate: string
  /** Inclusive `yyyy-MM-dd` upper bound, normally today. */
  toDate: string
}

/**
 * A null assignment field is a wildcard, mirroring
 * `teacher_can_access_student`: the student matches when every non-null
 * assignment field equals the student's own placement.
 */
function assignmentMatchesStudent(
  assignment: TeacherAssignmentRow,
  student: TeacherStudentRow
) {
  return (
    assignment.program_id === student.program_id &&
    (assignment.year_level === null ||
      assignment.year_level === student.year_level) &&
    (assignment.section === null || assignment.section === student.section) &&
    (assignment.campus === null || assignment.campus === student.campus)
  )
}

type ServerSupabaseClient = Awaited<ReturnType<typeof createServerSupabaseClient>>

/**
 * Fetches the active students for one assignment, pushing every non-null
 * assignment field into the query. A null field stays a wildcard — the same
 * rule as `assignmentMatchesStudent` — so it adds no predicate at all.
 */
async function fetchStudentsForAssignment(
  supabase: ServerSupabaseClient,
  assignment: TeacherAssignmentRow,
) {
  return fetchAllRows<TeacherStudentRow>((from, to) => {
    let query = supabase
      .from("students")
      .select(
        "id, student_id, full_name, year_level, section, campus, program_id"
      )
      .eq("status", "active")
      .eq("program_id", assignment.program_id)

    if (assignment.year_level !== null) {
      query = query.eq("year_level", assignment.year_level)
    }
    if (assignment.section !== null) {
      query = query.eq("section", assignment.section)
    }
    if (assignment.campus !== null) {
      query = query.eq("campus", assignment.campus)
    }

    return query
      .order("full_name", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to)
      .returns<TeacherStudentRow[]>()
  })
}

/** Attendance in range for the given students only, in date/student order. */
async function fetchAttendanceForStudents(
  supabase: ServerSupabaseClient,
  studentIds: number[],
  fromDate: string,
  toDate: string,
) {
  const attendance = await fetchRowsForStudentIds(studentIds, (ids) =>
    fetchAllRows<TeacherAttendanceRow>((from, to) =>
      supabase
        .from("attendance_records")
        .select(
          "student_id, attendance_date, time_in, time_out, attendance_status"
        )
        .in("student_id", ids)
        .gte("attendance_date", fromDate)
        .lte("attendance_date", toDate)
        .order("attendance_date", { ascending: true })
        .order("student_id", { ascending: true })
        .range(from, to)
        .returns<TeacherAttendanceRow[]>()
    )
  )

  // Batches return rows grouped by student batch; restore date/student order.
  return attendance.sort(
    (first, second) =>
      first.attendance_date.localeCompare(second.attendance_date) ||
      first.student_id - second.student_id
  )
}

/** RFID cards for the given students only. */
async function fetchCardsForStudents(
  supabase: ServerSupabaseClient,
  studentIds: number[],
) {
  return fetchRowsForStudentIds(studentIds, (ids) =>
    fetchAllRows<TeacherRfidCardRow>((from, to) =>
      supabase
        .from("rfid_cards")
        .select("student_id, card_status")
        .in("student_id", ids)
        .order("student_id", { ascending: true })
        .range(from, to)
        .returns<TeacherRfidCardRow[]>()
    )
  )
}

/**
 * Reads only the signed-in teacher's assigned students and their attendance.
 * Assignment predicates are pushed into the student query and the resulting
 * student ids scope the attendance and card queries, so the database never
 * returns other classes' rows just to discard them in memory. Row Level
 * Security still applies on top; no service-role key is involved. The
 * in-memory assignment check remains as a guard so a student outside the
 * assignment set can never leak into the dashboard.
 */
export async function fetchTeacherDashboardSnapshot({
  authUserId,
  fromDate,
  toDate,
}: TeacherDashboardSnapshotInput): Promise<TeacherDashboardSnapshot> {
  const supabase = await createServerSupabaseClient()

  const { data: teacher, error: teacherError } = await supabase
    .from("teachers")
    .select("id")
    .eq("user_id", authUserId)
    .maybeSingle<{ id: number }>()

  if (teacherError) throw new Error(teacherError.message)
  if (!teacher) {
    throw new Error(
      "No teacher record is linked to this account. Contact an administrator."
    )
  }

  const assignments = await fetchAllRows<TeacherAssignmentRow>((from, to) =>
    supabase
      .from("teacher_assignments")
      .select("program_id, year_level, section, campus, status")
      .eq("teacher_id", teacher.id)
      .eq("status", "active")
      .range(from, to)
      .returns<TeacherAssignmentRow[]>()
  )

  if (assignments.length === 0) {
    return { students: [], attendance: [], cards: [] }
  }

  const studentLists = await Promise.all(
    assignments.map((assignment) =>
      fetchStudentsForAssignment(supabase, assignment)
    )
  )

  // Overlapping assignments can return the same student more than once.
  const studentsById = new Map<number, TeacherStudentRow>()
  for (const student of studentLists.flat()) {
    studentsById.set(student.id, student)
  }

  const assignedStudents = [...studentsById.values()]
    .filter((student) =>
      assignments.some((assignment) =>
        assignmentMatchesStudent(assignment, student)
      )
    )
    .sort(
      (first, second) =>
        first.full_name.localeCompare(second.full_name) || first.id - second.id
    )

  if (assignedStudents.length === 0) {
    return { students: [], attendance: [], cards: [] }
  }

  const assignedStudentIds = assignedStudents.map((student) => student.id)
  const [attendance, cards] = await Promise.all([
    fetchAttendanceForStudents(supabase, assignedStudentIds, fromDate, toDate),
    fetchCardsForStudents(supabase, assignedStudentIds),
  ])

  return { students: assignedStudents, attendance, cards }
}
