import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getRfidCardDirectory } from "@/features/rfid/Cards"

import { RfidCardsDirectory } from "./components/RfidCardsDirectory"
import { RfidCardsSkeleton } from "./components/RfidCardsSkeleton"

export const metadata: Metadata = {
  title: "RFID cards",
}

// Card records change from this page itself, so nothing is cached.
export const dynamic = "force-dynamic"

async function RfidCardsContent() {
  let directory

  try {
    directory = await getRfidCardDirectory()
  } catch (error) {
    return (
      <DataErrorCard
        title="RFID cards could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "Could not load RFID cards. Try again."
        }
      />
    )
  }

  return <RfidCardsDirectory directory={directory} />
}

export default function AdminRfidCardsPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <LiveRefresh channel="live-admin-rfid-cards" tables={["rfid_cards", "students", "programs"]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            RFID cards
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Register cards and update their status. Assign cards in Students.
          </p>
        </div>
      </div>

      <Suspense fallback={<RfidCardsSkeleton />}>
        <RfidCardsContent />
      </Suspense>
    </div>
  )
}
