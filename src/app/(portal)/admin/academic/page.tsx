import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { TabsContent } from "@/components/ui/Tabs"
import { getAcademicCatalog } from "@/features/academic/Catalog"
import { parseAcademicTab, type AcademicTab } from "@/features/academic/Schema"

import { AcademicTabs } from "./components/AcademicTabs"
import { KpiCards } from "./components/KpiCards"
import { PanelSkeleton } from "./components/PanelSkeleton"
import { ProgramsTable } from "./components/ProgramsTable"
import { SectionsTable } from "./components/SectionsTable"
import { SubjectsTable } from "./components/SubjectsTable"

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

function liveCount(rows: { status: string }[]) {
  return rows.filter((row) => row.status !== "archived").length
}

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

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <KpiCards kpis={catalog.kpis} />

      <AcademicTabs
        defaultTab={tab}
        programCount={liveCount(catalog.programs)}
        subjectCount={liveCount(catalog.courses)}
        sectionCount={liveCount(catalog.sections)}
      >
        <TabsContent value="programs">
          <ProgramsTable programs={catalog.programs} />
        </TabsContent>
        <TabsContent value="subjects">
          <SubjectsTable courses={catalog.courses} programs={catalog.programs} />
        </TabsContent>
        <TabsContent value="sections">
          <SectionsTable
            sections={catalog.sections}
            programs={catalog.programs}
            yearLevels={catalog.yearLevels}
            campuses={catalog.campuses}
          />
        </TabsContent>
      </AcademicTabs>
    </div>
  )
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
      <Suspense fallback={<PanelSkeleton />}>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Academic setup
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Manage programs, subjects, and sections. Archiving keeps attendance history.
          </p>
        </div>
        <AcademicContent tab={tab} />
      </Suspense>
    </div>
  )
}
