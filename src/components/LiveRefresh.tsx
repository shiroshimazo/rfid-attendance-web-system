"use client"

import { useRouter } from "next/navigation"
import { QueryClientContext } from "@tanstack/react-query"
import { useContext, useEffect } from "react"
import { schoolDateKey } from "@/lib/SchoolTime"

import { isSupabaseConfigured } from "@/services/supabase/Config"
import { createBrowserSupabaseClient } from "@/services/supabase/Client"

const defaultTables = [
  "calendar_entries",
  "attendance_day_marks",
  "attendance_records",
  "subject_attendance",
  "subject_schedules",
  "subject_enrollments",
  "rfid_cards",
  "sms_notifications",
  "students",
  "teachers",
  "teacher_assignments",
  "class_schedules",
  "programs",
  "courses",
] as const

interface LiveRefreshProps {
  tables?: readonly string[]
  channel?: string
  debounceMs?: number
}

/**
 * Subscribes to Supabase Realtime postgres_changes and revalidates the
 * current server-component tree via router.refresh(). Mount once per
 * live page (dashboards, attendance panels). Renders nothing.
 */
export function LiveRefresh({
  tables = defaultTables,
  channel = "live-attendance",
  debounceMs = 800,
}: LiveRefreshProps) {
  const queryClient = useContext(QueryClientContext)
  const router = useRouter()
  // Equal table lists must not reconnect on every server refresh.
  const tableKey = [...new Set(tables)].sort().join(",")

  useEffect(() => {
    if (!isSupabaseConfigured()) return

    const supabase = createBrowserSupabaseClient()
    let timer: ReturnType<typeof setTimeout> | null = null
    let connected = false
    let disposed = false
    let pending = false
    let schoolDate = schoolDateKey(new Date())
    const schedule = () => {
      if (disposed) return
      pending = true
      if (timer !== null) return
      timer = setTimeout(() => {
        timer = null
        if (disposed) return
        // Keep drafts intact while minimized or editing a dialog. Retain the
        // pending update so the recovery tick can apply it after editing ends.
        if (document.visibilityState !== "visible" || document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return
        pending = false
        schoolDate = schoolDateKey(new Date())
        if (channel === "live-admin-reports") void queryClient?.invalidateQueries({ queryKey: ["subject-report"] })
        router.refresh()
      }, debounceMs)
    }

    const builder = supabase.channel(channel)
    for (const table of tableKey.split(",").filter(Boolean)) {
      builder.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        schedule
      )
    }

    builder.subscribe(status => {
      if (disposed) return
      connected = status === "SUBSCRIBED"
      if (connected) schedule() // Includes changes missed before initial/reconnection subscription.
    })
    const recover = () => {
      if (document.visibilityState === "visible" && (pending || !connected || schoolDateKey(new Date()) !== schoolDate)) schedule()
    }
    window.addEventListener("online", schedule)
    document.addEventListener("visibilitychange", recover)
    // Recover missed changes while disconnected, and roll today's views over at
    // Manila midnight even when there are no database events.
    const recovery = setInterval(recover, 30_000)

    return () => {
      disposed = true
      if (timer !== null) clearTimeout(timer)
      clearInterval(recovery)
      window.removeEventListener("online", schedule)
      document.removeEventListener("visibilitychange", recover)
      void supabase.removeChannel(builder)
    }
  }, [queryClient, router, channel, tableKey, debounceMs])

  return null
}
