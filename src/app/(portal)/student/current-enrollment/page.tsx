import { Suspense } from "react"
import { EnrollmentSkeleton } from "./EnrollmentSkeleton"
import type { Metadata } from "next"
import { unstable_rethrow } from "next/navigation"
import { LiveRefresh } from "@/components/LiveRefresh"
import { DataErrorCard } from "@/components/DataErrorCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { getCurrentEnrollment } from "@/features/subject-attendance/CurrentEnrollment"

import { EnrolledSubjectsTable } from "./EnrolledSubjectsTable"

export const metadata: Metadata = { title: "Current Enrollment" }
export const dynamic = "force-dynamic"

async function EnrollmentContent() {
  let data
  try { data = await getCurrentEnrollment() }
  catch (error) {
    unstable_rethrow(error)
    return <div className="p-4 md:p-6"><DataErrorCard title="Enrollment could not be loaded" message="Please try again or contact an administrator." /></div>
  }
  const { student, schedules } = data
  const information = [
    ["Education Level", "College"],
    ["Campus", student.campus],
    ["Program", student.program?.program_name],
    ["Year Level", student.year_level],
    ["Current Section", [student.program?.program_code, student.section].filter(Boolean).join(" ")],
    ["Academic Year", "Not recorded"],
  ]
  return <>
    {data.teacherNamesUnavailable && <p role="status" className="text-sm text-muted-foreground">Teacher names are temporarily unavailable. Your enrollment details are shown below.</p>}
    <Card className="gap-0 overflow-hidden rounded-2xl py-0">
      <CardHeader className="border-b px-6 py-6"><CardTitle className="text-base font-medium">Enrollment Information</CardTitle></CardHeader>
      <CardContent className="p-6 md:px-10 md:py-8"><dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {information.map(([label, value]) => <div key={label} className="min-w-0 space-y-1"><dt className="text-sm font-semibold">{label}</dt><dd className="text-sm text-muted-foreground break-words">{value || "Not recorded"}</dd></div>)}
      </dl></CardContent>
    </Card>
    <Card className="gap-0 overflow-hidden rounded-2xl py-0">
      <CardHeader className="border-b px-6 py-6"><CardTitle className="text-base font-medium">Enrolled Subjects</CardTitle></CardHeader>
      <CardContent className="min-w-0 p-4">
        {schedules.length ? <EnrolledSubjectsTable schedules={schedules} /> : <div className="py-12 text-center"><h2 className="font-medium">No active subject enrollments</h2><p className="mt-2 text-sm text-muted-foreground">Your enrolled subjects will appear here after an administrator assigns them.</p></div>}
      </CardContent>
    </Card>
  </>
}

export default function CurrentEnrollmentPage() {
  return <div className="@container/main flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
    <LiveRefresh channel="live-student-enrollment" tables={["subject_enrollments", "subject_schedules", "students", "teachers", "courses", "programs"]} />
    <h1 className="text-2xl font-semibold tracking-tight">Current Enrollment</h1>
    <Suspense fallback={<EnrollmentSkeleton />}><EnrollmentContent /></Suspense>
  </div>
}
