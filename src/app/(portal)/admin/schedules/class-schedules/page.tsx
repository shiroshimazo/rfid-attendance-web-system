import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import {
  pilotProgramCode,
  pilotYearLevel,
} from "@/features/academic/Pilot"
import {
  getScheduleDirectory,
  parseSchedulePanelQuery,
  type ScheduleSearchParams,
  type SchedulePanelQuery,
} from "@/features/schedules/Directory"

import { FiltersBar } from "../components/FiltersBar"
import { KpiCards } from "../components/KpiCards"
import { PanelSkeleton } from "../components/PanelSkeleton"
import { SchedulesTable } from "../components/SchedulesTable"

export const metadata: Metadata = {
  title: "Class Schedules",
}

// Schedules change from this page itself, so nothing is cached.
export const dynamic = "force-dynamic"

async function SchedulesContent({ query }: { query: SchedulePanelQuery }) {
  let directory

  try {
    directory = await getScheduleDirectory(query)
  } catch (error) {
    return (
      <DataErrorCard
        title="Class schedules could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while reading class schedules."
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <KpiCards kpis={directory.kpis} />
      <FiltersBar query={directory.query} />
      <SchedulesTable directory={directory} />
    </div>
  )
}

export default async function AdminSchedulesPage({
  searchParams,
}: {
  searchParams: Promise<ScheduleSearchParams>
}) {
  const query = parseSchedulePanelQuery(await searchParams)
  const suspenseKey = [query.search.join(","), query.session, query.day].join("|")

  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-schedules" />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Class Schedules
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Class start times and grace windows that decide when a tap counts
            as Late. Locked to {pilotProgramCode} {pilotYearLevel} while
            the pilot runs.
          </p>
        </div>
      </div>

      <Suspense key={suspenseKey} fallback={<PanelSkeleton />}>
        <SchedulesContent query={query} />
      </Suspense>
    </div>
  )
}
