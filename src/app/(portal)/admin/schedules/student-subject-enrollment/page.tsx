import type { Metadata } from "next"
import { Suspense } from "react"
import { LiveRefresh } from "@/components/LiveRefresh"
import { AdminSubjectEnrollmentPanel } from "@/features/subject-attendance/ServerPanels"
import { PanelSkeleton } from "../components/PanelSkeleton"

export const metadata: Metadata = { title: "Student subject enrollment" }
export const dynamic = "force-dynamic"

export default function Page() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-student-subject-enrollment" tables={["subject_schedules", "subject_enrollments", "students", "teachers", "courses"]} />
      <Suspense fallback={<PanelSkeleton />}>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Student subject enrollment</h1>
          <p className="text-sm text-muted-foreground">Assign students to their subject sessions.</p>
        </div>
        <AdminSubjectEnrollmentPanel />
      </Suspense>
    </div>
  )
}
