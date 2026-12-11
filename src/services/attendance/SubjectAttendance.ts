import { createServerSupabaseClient } from "@/services/supabase/Server"
import { fetchAllRows, fetchRowsForStudentIds } from "@/services/supabase/Pagination"
import type { SubjectAttendanceRow, SubjectEnrollment, SubjectRfidEvidence, SubjectSchedule, SubjectStudent } from "@/features/subject-attendance/Model"

export interface SubjectAttendanceFilters {
  from?: string
  to?: string
  /** Only rows for this student. */
  studentId?: number
  /** Only rows for these schedules; an empty list matches nothing. */
  scheduleIds?: number[]
}

export async function fetchSubjectAttendance(filters: SubjectAttendanceFilters = {}) {
  if (filters.scheduleIds?.length === 0) return [] as SubjectAttendanceRow[]

  const supabase = await createServerSupabaseClient()
  return fetchAllRows<SubjectAttendanceRow>((from, to) => {
    let query = supabase.from("subject_attendance").select("id, schedule_id, student_id, attendance_date, attendance_status, time_start, time_end, student_number, student_name, teacher_name, course_code, course_name, program_code, year_level, section, campus, confirmed_at")
    if (filters.from) query = query.gte("attendance_date", filters.from)
    if (filters.to) query = query.lte("attendance_date", filters.to)
    if (filters.studentId !== undefined) query = query.eq("student_id", filters.studentId)
    if (filters.scheduleIds) query = query.in("schedule_id", filters.scheduleIds)
    return query.order("attendance_date", { ascending: false }).order("id", { ascending: false }).range(from, to).returns<SubjectAttendanceRow[]>()
  })
}

export async function fetchSubjectSchedules(teacherId?: number) {
  const supabase = await createServerSupabaseClient()
  return fetchAllRows<SubjectSchedule>((from, to) => {
    let query = supabase.from("subject_schedules")
      .select("id, roster_version, program_id, teacher_id, course_id, year_level, section, campus, day_of_week, time_start, time_end, status, course:courses(course_code, course_name), teacher:teachers(full_name)")
    if (teacherId !== undefined) query = query.eq("teacher_id", teacherId)
    return query.order("day_of_week").order("time_start").order("id").range(from, to).returns<SubjectSchedule[]>()
  })
}

/** The signed-in teacher's own schedules; empty when no teacher record is linked. */
export async function fetchSubjectSchedulesForTeacher(authUserId: string) {
  const supabase = await createServerSupabaseClient()
  const { data: teacher, error } = await supabase
    .from("teachers").select("id").eq("user_id", authUserId).maybeSingle<{ id: number }>()

  if (error) throw new Error(error.message)
  if (!teacher) return [] as SubjectSchedule[]

  return fetchSubjectSchedules(teacher.id)
}

/** The `students.id` linked to this auth user, or null when none is linked. */
export async function fetchStudentIdByAuthUserId(authUserId: string) {
  const supabase = await createServerSupabaseClient()
  const { data: student, error } = await supabase
    .from("students").select("id").eq("user_id", authUserId).maybeSingle<{ id: number }>()

  if (error) throw new Error(error.message)
  return student?.id ?? null
}

export async function fetchSubjectEnrollments(scheduleIds?: number[]) {
  if (scheduleIds?.length === 0) return [] as SubjectEnrollment[]

  const supabase = await createServerSupabaseClient()
  return fetchAllRows<SubjectEnrollment>((from, to) => {
    let query = supabase.from("subject_enrollments")
      .select("schedule_id, student_id, active")
    if (scheduleIds) query = query.in("schedule_id", scheduleIds)
    return query.order("schedule_id").order("student_id")
      .range(from, to).returns<SubjectEnrollment[]>()
  })
}

export async function fetchSubjectRfidEvidence(date: string, studentIds?: number[]) {
  if (studentIds?.length === 0) return [] as SubjectRfidEvidence[]

  const supabase = await createServerSupabaseClient()
  const loadPage = (ids?: number[]) => (from: number, to: number) => {
    let query = supabase.from("attendance_records")
      .select("student_id, time_in, time_out").eq("attendance_date", date)
    if (ids) query = query.in("student_id", ids)
    return query.order("student_id")
      .range(from, to).returns<SubjectRfidEvidence[]>()
  }

  if (!studentIds) return fetchAllRows<SubjectRfidEvidence>(loadPage())

  return fetchRowsForStudentIds(studentIds, (ids) =>
    fetchAllRows<SubjectRfidEvidence>(loadPage(ids))
  )
}

export async function fetchSubjectStudents(studentIds?: number[]) {
  if (studentIds?.length === 0) return [] as SubjectStudent[]

  const supabase = await createServerSupabaseClient()
  const loadPage = (ids?: number[]) => (from: number, to: number) => {
    let query = supabase.from("students")
      .select("id, student_id, full_name, program_id, year_level, section, campus")
      .eq("status", "active")
    if (ids) query = query.in("id", ids)
    return query.order("full_name").order("id").range(from, to).returns<SubjectStudent[]>()
  }

  if (!studentIds) return fetchAllRows<SubjectStudent>(loadPage())

  return fetchRowsForStudentIds(studentIds, (ids) =>
    fetchAllRows<SubjectStudent>(loadPage(ids))
  )
}

export interface SubjectAssignment {
  id: number
  year_level: string | null
  section: string | null
  campus: string | null
  teacher: { full_name: string; status: string } | null
  course: { course_code: string; course_name: string; status: string } | null
}

export async function fetchSubjectAssignments() {
  const supabase = await createServerSupabaseClient()
  return fetchAllRows<SubjectAssignment>((from, to) => supabase.from("teacher_assignments")
    .select("id, year_level, section, campus, teacher:teachers(full_name, status), course:courses(course_code, course_name, status)")
    .eq("status", "active").order("id").range(from, to).returns<SubjectAssignment[]>())
}
