"use server"

import { auditActivity } from "@/services/audit/Log"

import { revalidatePath } from "next/cache"
import { requireRole } from "@/features/auth/Server"
import { createServerSupabaseClient } from "@/services/supabase/Server"
import { studentSubjectsSchema, confirmSubjectSchema, createSubjectScheduleSchema, editSubjectScheduleSchema, subjectEnrollmentSchema, subjectScheduleIdSchema } from "@/features/subject-attendance/Schema"

function refreshSubjectViews() {
  for (const path of ["/admin/archives", "/admin/schedules/subject-schedules", "/admin/schedules/student-subject-enrollment", "/admin/dashboard", "/admin/attendance", "/admin/reports", "/teacher/dashboard", "/teacher/attendance", "/teacher/reports", "/student/dashboard", "/student/my-attendance", "/student/current-enrollment"]) revalidatePath(path)
}

export async function confirmSubjectAction(input: unknown) {
  return auditActivity("confirm_subject", "subject_attendance", async () => {
    await requireRole("teacher")
    const parsed = confirmSubjectSchema.safeParse(input)
    if (!parsed.success) return { ok: false, message: "Choose a student, session date, and Present, Late or Absent." }
    const value = parsed.data
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.rpc("confirm_subject_attendance", {
      p_schedule_id: value.scheduleId, p_student_id: value.studentId, p_date: value.date,
      p_status: value.status, p_expected_confirmed_at: value.expectedConfirmedAt,
    })
    if (error) return { ok: false, message: error.code === "23505" ? "This subject session already has a confirmation under a previous schedule. Review the retained history." : error.message }
    refreshSubjectViews()
    return { ok: true, message: `Subject attendance confirmed ${value.status}.` }
  })
}

export async function createSubjectScheduleAction(input: unknown) {
  return auditActivity("create_subject_schedule", "subject_attendance", async () => {
    await requireRole("admin")
    const parsed = createSubjectScheduleSchema.safeParse(input)
    if (!parsed.success) return { ok: false, message: "Select an assignment, weekday, and valid start/end times." }
    const value = parsed.data
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.rpc("create_subject_schedule", {
      p_assignment_id: value.assignmentId, p_day: value.day, p_start: value.start, p_end: value.end,
    })
    if (error) return { ok: false, message: error.code === "23P01"
      ? "That time is occupied for this section and campus on the selected weekday. Choose a non-overlapping time."
      : error.code === "23505" ? "An active schedule already exists for that subject and time." : error.message }
    refreshSubjectViews()
    return { ok: true, message: "Subject schedule added." }
  })
}

export async function retireSubjectScheduleAction(input: unknown) {
  return auditActivity("retire_subject_schedule", "subject_attendance", async () => {
    await requireRole("admin")
    const parsed = subjectScheduleIdSchema.safeParse(input)
    if (!parsed.success) return { ok: false, message: "Select a valid subject schedule." }
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.rpc("retire_subject_schedule", { p_id: parsed.data })
    if (error) return { ok: false, message: error.message }
    refreshSubjectViews()
    return { ok: true, message: "Subject schedule retired; confirmations retained." }
  })
}

export async function saveSubjectEnrollmentAction(input: unknown) {
  return auditActivity("save_subject_enrollment", "subject_attendance", async () => {
    await requireRole("admin")
    const parsed = subjectEnrollmentSchema.safeParse(input)
    if (!parsed.success) return { ok: false, message: "Choose a subject schedule and valid students, then refresh before saving." }
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.rpc("save_subject_enrollment", {
      p_schedule_id: parsed.data.scheduleId,
      p_student_ids: [...new Set(parsed.data.studentIds)],
      p_expected_version: parsed.data.expectedVersion,
    })
    if (error) return { ok: false, message: error.message }
    refreshSubjectViews()
    return { ok: true, message: "Subject enrollment saved." }
  })
}

export async function editSubjectScheduleAction(input: unknown) {
  return auditActivity("edit_subject_schedule", "subject_attendance", async () => {
    await requireRole("admin")
    const parsed = editSubjectScheduleSchema.safeParse(input)
    if (!parsed.success) return { ok: false, message: "Choose valid start/end times, with the end after the start." }
    const value = parsed.data
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.rpc("edit_subject_schedule_time", {
      p_id: value.scheduleId, p_start: value.start, p_end: value.end,
      p_expected_start: value.expectedStart, p_expected_end: value.expectedEnd,
    })
    if (error) return { ok: false, message: error.code === "23P01" || error.code === "23505"
      ? "That time is occupied for this section and campus on the selected weekday. Choose a non-overlapping time."
      : error.message }
    refreshSubjectViews()
    return { ok: true, message: "Schedule time updated; existing attendance confirmations retained." }
  })
}

export async function saveStudentSubjectsAction(input: unknown) {
  return auditActivity("save_student_subjects", "subject_attendance", async () => {
    await requireRole("admin")
    const parsed = studentSubjectsSchema.safeParse(input)
    if (!parsed.success) return { ok: false, message: "Choose a student and valid subject sessions." }
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.rpc("save_student_subjects", {
      p_student_id: parsed.data.studentId, p_changes: parsed.data.changes,
    })
    if (error) return { ok: false, message: error.code === "40001"
      ? "Enrollment changed. Reopen the student and review the latest sessions."
      : "Could not save subjects. Refresh and try again." }
    refreshSubjectViews()
    return { ok: true, message: "Student subjects saved." }
  })
}
