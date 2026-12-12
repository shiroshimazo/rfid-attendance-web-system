import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getStudentDirectory } from "@/features/students/Directory"

import { StudentsDirectory } from "./components/StudentsDirectory"
import { KpiCards } from "./components/KpiCards"
import { StudentsSkeleton } from "./components/StudentsSkeleton"

export const metadata: Metadata = {
  title: "Students",
}

// Student records change from this page itself, so nothing is cached.
export const dynamic = "force-dynamic"

async function StudentsContent() {
  let directory

  try {
    directory = await getStudentDirectory()
  } catch (error) {
    return (
      <DataErrorCard
        title="Student records could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "Could not load student records. Try again."
        }
      />
    )
  }

  return (
    <>
      <KpiCards students={directory.students} />
      <StudentsDirectory directory={directory} />
    </>
  )
}

export default function AdminStudentsPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-students" tables={["students", "rfid_cards", "programs", "academic_sections"]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Students
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Manage student accounts, class details, and RFID cards.
          </p>
        </div>
      </div>

      <Suspense fallback={<StudentsSkeleton />}>
        <StudentsContent />
      </Suspense>
    </div>
  )
}
