import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { getRfidCardDirectory } from "@/features/rfid/Cards"

import { RfidCardsDirectory } from "./components/RfidCardsDirectory"
import { RfidCardsHeader } from "./components/RfidCardsHeader"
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
      <Suspense fallback={<RfidCardsSkeleton />}>
        <RfidCardsHeader />
        <RfidCardsContent />
      </Suspense>
    </div>
  )
}
