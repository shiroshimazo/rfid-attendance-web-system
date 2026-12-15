import type { AcademicCatalog, AcademicTab } from "@/features/academic/Schema"

import { AcademicHeader, AcademicPanel } from "./AcademicPanel"
import styles from "./PanelSkeleton.module.css"

const emptyCatalog: AcademicCatalog = {
  programs: [], courses: [], sections: [], yearLevels: [], campuses: [],
  kpis: {
    activePrograms: 0, archivedPrograms: 0, activeCourses: 0, assignableCourses: 0,
    activeSections: 0, assignableSections: 0, unavailableEntries: 0,
  },
}

export function PanelSkeleton({ tab = "programs" }: { tab?: AcademicTab }) {
  return (
    <div role="status" aria-label="Loading the academic catalog">
      <div inert aria-hidden="true" className={styles.skeleton}>
        <div className="flex flex-col gap-4 md:gap-6">
          <AcademicHeader />
          <AcademicPanel catalog={emptyCatalog} tab={tab} />
        </div>
      </div>
    </div>
  )
}
