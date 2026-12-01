import { requireRole } from "@/features/auth/Server"
import type { SmsLogQuery, SmsStatus } from "@/features/sms-logs/Query"
import { createServerSupabaseClient } from "@/services/supabase/Server"

export interface SmsLogRow {
  id: number
  attendance_id: number
  parent_contact_number: string
  message: string
  sms_status: SmsStatus
  created_at: string
  sent_at: string | null
  delivery_enabled: boolean
  delivery_started_at: string | null
  delivery_result: string | null
  provider_message_id: string | null
  student: { full_name: string; student_id: string } | null
  attendance: {
    attendance_date: string
    campus: string
    card: { rfid_number: string } | null
  } | null
}

export const smsLogPageSize = 10

export async function fetchSmsLogs(query: SmsLogQuery) {
  await requireRole("admin")
  const supabase = await createServerSupabaseClient()
  const isPhoneSearch = /^[+\d()\s-]+$/.test(query.search) && /\d/.test(query.search)
  const searchByName = Boolean(query.search) && !isPhoneSearch
  const studentJoin = searchByName ? "student:students!inner" : "student:students"
  let request = supabase.from("sms_notifications").select(
    `id, attendance_id, parent_contact_number, message, sms_status, created_at, sent_at, delivery_enabled, delivery_started_at, delivery_result, provider_message_id, ${studentJoin}(full_name, student_id), attendance:attendance_records!sms_attendance_belongs_to_student_fk(attendance_date, campus, card:rfid_cards(rfid_number))`,
    { count: "exact" }
  ).gte("created_at", `${query.from}T00:00:00+08:00`)
    .lt("created_at", new Date(Date.parse(`${query.to}T00:00:00+08:00`) + 86400000).toISOString())
  if (isPhoneSearch) {
    request = request.ilike("parent_contact_number", `%${query.search.replace(/\D/g, "")}%`)
  } else if (searchByName) {
    const literal = query.search.replace(/[\\%_]/g, "\\$&")
    request = request.ilike("student.full_name", `%${literal}%`)
  }
  if (query.status !== "all") request = request.eq("sms_status", query.status)
  const { data, count, error } = await request.order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range((query.page - 1) * smsLogPageSize, query.page * smsLogPageSize - 1)
    .returns<SmsLogRow[]>()
  if (error) throw new Error(error.message)
  return { rows: data ?? [], count: count ?? 0, pageCount: Math.max(1, Math.ceil((count ?? 0) / smsLogPageSize)) }
}
