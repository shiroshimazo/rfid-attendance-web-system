import Link from "next/link"

import {
  Clock4,
  ScanLine,
  UserRoundCheck,
  UserRoundX,
  type LucideIcon,
} from "lucide-react"

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { StudentDashboardKpis } from "@/features/attendance/student-dashboard"

interface KpiCardProps {
  href: string
  label: string
  value: number
  icon: LucideIcon
  detail: string
}

function KpiCard({ href, label, value, icon: Icon, detail }: KpiCardProps) {
  return (
    <Link href={href} className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
      <Card className="@container/card h-full gap-4 transition-colors hover:border-primary/50 hover:bg-muted/30 group-focus-visible:border-primary/50">
        <CardHeader>
          <CardDescription className="flex items-center gap-2 underline underline-offset-2">
            <Icon aria-hidden className="size-4" />
            {label}
          </CardDescription>
          <CardTitle className={label === "Days Present" ? "text-3xl font-semibold tabular-nums" : "text-xl font-semibold tabular-nums"}>
            {value}
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 text-sm">
          <p className="text-muted-foreground text-pretty">{detail}</p>
        </CardFooter>
      </Card>
    </Link>
  )
}

export function KpiCards({ kpis }: { kpis: StudentDashboardKpis }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4"
    >
      <KpiCard
        href="/student/my-attendance?status=Attended"
        label="Days Present"
        value={kpis.totalPresent}
        icon={UserRoundCheck}
        detail="Includes late arrivals. Excludes online/manual and no-class days."
      />
      <KpiCard
        href="/student/my-attendance?status=Late"
        label="Days Late"
        value={kpis.totalLate}
        icon={Clock4}
        detail="Tap-ins after the cutoff."
      />
      <KpiCard
        href="/student/my-attendance?status=Absent"
        label="Days Absent"
        value={kpis.totalAbsent}
        icon={UserRoundX}
        detail="Recorded absences only."
      />
      <KpiCard
        href="/student/my-attendance"
        label="RFID Taps"
        value={kpis.totalRfidTaps}
        icon={ScanLine}
        detail="Time-in and time-out taps."
      />
    </div>
  )
}
