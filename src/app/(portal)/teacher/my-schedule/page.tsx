import type { Metadata } from "next"
import { Suspense } from "react"
import { unstable_rethrow } from "next/navigation"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getTeacherSchedule } from "@/features/schedules/TeacherSchedule"

import { ScheduleSkeleton } from "./components/ScheduleSkeleton"
import { ScheduleTable } from "./components/ScheduleTable"

export const metadata: Metadata = { title: "My Schedule" }
export const dynamic = "force-dynamic"

async function ScheduleContent() {
  let schedules
  try {
    schedules = await getTeacherSchedule()
  } catch (error) {
    unstable_rethrow(error)
  }
  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">My Schedule</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Check your weekly class times, subjects, sections and campuses.
        </p>
      </div>
      {schedules ? <ScheduleTable schedules={schedules} /> : (
        <DataErrorCard
          title="Your schedule could not be loaded"
          message="Please try again. If the problem continues, contact an administrator."
        />
      )}
    </>
  )
}

export default function TeacherSchedulePage() {
  return (
    <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-teacher-schedule" tables={["subject_schedules", "teacher_assignments", "courses"]} />

      <Suspense fallback={<ScheduleSkeleton />}>
        <ScheduleContent />
      </Suspense>
    </div>
  )
}
