import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getAcademicCatalog } from "@/features/academic/Catalog"
import { parseAcademicTab, type AcademicTab } from "@/features/academic/Schema"

import { AcademicHeader, AcademicPanel } from "./components/AcademicPanel"
import { PanelSkeleton } from "./components/PanelSkeleton"

export const metadata: Metadata = {
  title: "Academic setup",
}

// The catalog changes from this page itself, so nothing is cached.
export const dynamic = "force-dynamic"

// Usage counts come from placements too, so those tables refresh the page.
const liveTables = [
  "programs",
  "courses",
  "academic_sections",
  "students",
  "teacher_assignments",
  "subject_schedules",
] as const

async function AcademicContent({ tab }: { tab: AcademicTab }) {
  let catalog

  try {
    catalog = await getAcademicCatalog()
  } catch (error) {
    return (
      <DataErrorCard
        title="The academic catalog could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "Could not load academic records. Try again."
        }
      />
    )
  }

  return <AcademicPanel catalog={catalog} tab={tab} />
}

export default async function AdminAcademicPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const tab = parseAcademicTab((await searchParams).tab)

  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-academic" tables={liveTables} />
      <Suspense fallback={<PanelSkeleton tab={tab} />}>
        <AcademicHeader />
        <AcademicContent tab={tab} />
      </Suspense>
    </div>
  )
}
