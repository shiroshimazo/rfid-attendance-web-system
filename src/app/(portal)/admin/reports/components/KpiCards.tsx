import { ReportDataArea } from "@/features/reports/ReportLoading"
import type { ReactNode } from "react"

import {
  ScanLine,
  UserRoundCheck,
  UserRoundX,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { ReportsKpis } from "@/features/reports/Panel"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { formatNumber } from "@/lib/Format"

interface KpiCardProps {
  label: string
  value: ReactNode
  icon: LucideIcon
  detail: string
}

function KpiCard({ label, value, icon: Icon, detail }: KpiCardProps) {
  return (
    <Card className="@container/card gap-4" data-print="block">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Icon aria-hidden className="size-4" />
          {label}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[16rem]/card:text-3xl">
          <ReportDataArea>{value}</ReportDataArea>
        </CardTitle>
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground text-pretty">
        {detail}
      </CardFooter>
    </Card>
  )
}

export function ReportKpiCard({ kpis, sessionDays, index }: {
  kpis: ReportsKpis; sessionDays: number; index: number
}) {
  const dayLabel = `${formatNumber(sessionDays)} recorded day${sessionDays === 1 ? "" : "s"}`
  return [
      <KpiCard
        key="0"
        label="Active students"
        value={<SlidingNumber value={kpis.totalStudents} />}
        icon={UsersRound}
        detail={`${kpis.representedStudents} students have records, including archived students.`}
      />,
      <KpiCard
        key="1"
        label="Present"
        value={<SlidingNumber value={kpis.totalPresent} />}
        icon={UserRoundCheck}
        detail={`Check-ins across ${dayLabel}, including late arrivals.`}
      />,
      <KpiCard
        key="2"
        label="Absent"
        value={<SlidingNumber value={kpis.totalAbsent} />}
        icon={UserRoundX}
        detail={`Recorded absences across ${dayLabel}.`}
      />,
      <KpiCard
        key="3"
        label="RFID taps"
        value={<SlidingNumber value={kpis.rfidScans} />}
        icon={ScanLine}
        detail="Counts check-in and check-out taps only."
      />
  ][index]
}

export function KpiCards({ kpis, sessionDays }: { kpis: ReportsKpis; sessionDays: number }) {
  return <section aria-label="Report key performance indicators" className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
    {[0, 1, 2, 3].map(index => <ReportKpiCard key={index} index={index} kpis={kpis} sessionDays={sessionDays} />)}
  </section>
}
