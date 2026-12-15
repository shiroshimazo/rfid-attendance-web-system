import type { RfidCardDirectory } from "@/features/rfid/Cards"

import { RfidCardsDirectory } from "./RfidCardsDirectory"
import { RfidCardsHeader } from "./RfidCardsHeader"
import styles from "./RfidCardsSkeleton.module.css"

const emptyDirectory: RfidCardDirectory = {
  cards: [],
  programs: [],
  stats: { total: 0, active: 0, lost: 0, unassigned: 0, withoutActiveCard: 0 },
}

export function RfidCardsSkeleton() {
  return (
    <div role="status" aria-label="Loading RFID cards">
      <div inert aria-hidden="true" className={`${styles.skeleton} flex flex-col gap-4 md:gap-6`}>
        <RfidCardsHeader />
        <RfidCardsDirectory directory={emptyDirectory} loading />
      </div>
    </div>
  )
}
