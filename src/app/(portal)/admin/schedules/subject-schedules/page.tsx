import type { Metadata } from "next"
import { Suspense } from "react"
import { LiveRefresh } from "@/components/LiveRefresh"
import { AdminSubjectSchedulesPanel } from "@/features/subject-attendance/ServerPanels"
import { PanelSkeleton } from "../components/PanelSkeleton"

export const metadata: Metadata = { title: "Subject schedules" }
export const dynamic = "force-dynamic"

export default function Page() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-subject-schedules" tables={["subject_schedules", "teacher_assignments", "teachers", "courses"]} />
      <Suspense fallback={<PanelSkeleton />}>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Subject schedules</h1>
          <p className="text-sm text-muted-foreground">Manage subject sessions and teacher assignments.</p>
        </div>
        <AdminSubjectSchedulesPanel />
      </Suspense>
    </div>
  )
}
