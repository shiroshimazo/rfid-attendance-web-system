import type { ReactNode } from "react"

import {
  Clock4,
  CalendarOff,
  Laptop,
  UserRoundCheck,
  UserRoundX,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { AttendancePanelKpis } from "@/features/attendance/Panel"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { formatNumber, formatPercent } from "@/lib/Format"

interface KpiCardProps {
  label: string
  value: ReactNode
  icon: LucideIcon
  detail: string
  share?: string
}

function KpiCard({ label, value, icon: Icon, detail, share }: KpiCardProps) {
  return (
    <Card className="@container/card gap-4">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Icon aria-hidden className="size-4" />
          {label}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[16rem]/card:text-3xl">
          {value}
        </CardTitle>
        {share ? (
          <CardAction>
            <Badge variant="outline" className="tabular-nums">
              {share}
            </Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground text-pretty">
        {detail}
      </CardFooter>
    </Card>
  )
}

function shareOf(value: number, total: number) {
  return total > 0 ? formatPercent((value / total) * 100) : undefined
}

export function KpiCards({
  kpis,
  readableDate,
}: {
  kpis: AttendancePanelKpis
  readableDate: string
}) {
  return (
    <section
      aria-label="Attendance summary"
      className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3"
    >
      <KpiCard
        label="Total students"
        value={<SlidingNumber value={kpis.totalStudents} />}
        icon={UsersRound}
        detail="Active students matching these filters."
      />
      <KpiCard
        label="Present"
        value={<SlidingNumber value={kpis.present} />}
        icon={UserRoundCheck}
        share={shareOf(kpis.present, kpis.expectedStudents)}
        detail={`Time in on ${readableDate}, including late arrivals.`}
      />
      <KpiCard
        label="Late"
        value={<SlidingNumber value={kpis.late} />}
        icon={Clock4}
        share={shareOf(kpis.late, kpis.expectedStudents)}
        detail={`After the late cutoff on ${readableDate}. Counts as present.`}
      />
      <KpiCard
        label="Absent"
        value={<SlidingNumber value={kpis.absent} />}
        icon={UserRoundX}
        share={shareOf(kpis.absent, kpis.expectedStudents)}
        detail={`Only recorded absences. ${formatNumber(kpis.noRecord)} students have no tap yet.`}
      />
      <KpiCard label="No classes" value={<SlidingNumber value={kpis.noClasses} />} icon={CalendarOff} detail="Excluded from daily RFID attendance." />
      <KpiCard label="Online / manual" value={<SlidingNumber value={kpis.onlineManual} />} icon={Laptop} detail="Attendance is confirmed in Subject Attendance." />
    </section>
  )
}
