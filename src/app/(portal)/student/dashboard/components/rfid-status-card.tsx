import { Nfc } from "lucide-react"

import { RfidStatusBadge } from "@/components/attendance-status-badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { StudentRfidInfo } from "@/features/attendance/student-dashboard"
import { formatDateValue } from "@/lib/format"

export function RfidStatusCard({ rfid }: { rfid: StudentRfidInfo }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Nfc aria-hidden className="size-4" />
          RFID card
        </CardDescription>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {rfid.display === "Registered" && <span>Registered</span>}
          {rfid.display === "Not registered" ? "Not registered" : <RfidStatusBadge status={rfid.cardStatus} />}
        </CardTitle>
      </CardHeader>
      {rfid.rfidNumber && (
        <CardContent>
          <dl className="mt-3 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-sm text-muted-foreground">Card number</dt>
              <dd className="font-mono text-sm tabular-nums">
                {rfid.rfidNumber}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-sm text-muted-foreground">Assigned</dt>
              <dd className="text-sm font-medium">
                {formatDateValue(rfid.assignedDate)}
              </dd>
            </div>
          </dl>
        </CardContent>
      )}
    </Card>
  )
}
