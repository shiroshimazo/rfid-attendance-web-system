import { TabsContent } from "@/components/ui/Tabs"
import type { AcademicCatalog, AcademicTab } from "@/features/academic/Schema"

import { AcademicTabs } from "./AcademicTabs"
import { KpiCards } from "./KpiCards"
import { ProgramsTable } from "./ProgramsTable"
import { SectionsTable } from "./SectionsTable"
import { SubjectsTable } from "./SubjectsTable"

function liveCount(rows: { status: string }[]) {
  return rows.filter((row) => row.status !== "archived").length
}

export function AcademicHeader() {
  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">
        Academic setup
      </h1>
      <p className="text-sm text-muted-foreground text-pretty">
        Manage programs, subjects, and sections. Archiving keeps attendance history.
      </p>
    </div>
  )
}

export function AcademicPanel({ catalog, tab }: { catalog: AcademicCatalog; tab: AcademicTab }) {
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
