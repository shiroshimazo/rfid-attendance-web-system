import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getTeacherStudentsData } from "@/features/students/TeacherDirectory"

import { PanelSkeleton } from "./components/PanelSkeleton"
import { StudentsTable } from "./components/StudentsTable"

export const metadata: Metadata = {
  title: "Students",
}

// Attendance changes with every RFID tap, so the page is never cached.
export const dynamic = "force-dynamic"

async function StudentsContent() {
  const heading = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Students
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          View students in your assigned classes and today&apos;s campus RFID attendance.
        </p>
      </div>
    </div>
  )
  let data

  try {
    data = await getTeacherStudentsData()
  } catch (error) {
    return (
      <>
        {heading}
        <DataErrorCard
          title="Student records could not be loaded"
          message={
            error instanceof Error
              ? error.message
              : "An unexpected error occurred while reading student records."
          }
        />
      </>
    )
  }

  return (
    <>
      {heading}
      <StudentsTable
        students={data.students}
        options={data.options}
        hasStudents={data.hasStudents}
      />
    </>
  )
}

export default function TeacherStudentsPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-teacher-students" />
      <Suspense fallback={<PanelSkeleton />}>
        <StudentsContent />
      </Suspense>
    </div>
  )
}
