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
import type { TeacherAttendancePanelKpis } from "@/features/attendance/TeacherAttendance"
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
  kpis: TeacherAttendancePanelKpis
  readableDate: string
}) {
  return (
    <section
      aria-label="Attendance summary"
      className="grid min-w-0 grid-flow-col auto-cols-[minmax(12rem,1fr)] gap-4 overflow-x-auto"
    >
      <KpiCard
        label="Assigned Students"
        value={<SlidingNumber value={kpis.totalAssigned} />}
        icon={UsersRound}
        detail="Assigned students matching the current filters."
      />
      <KpiCard
        label="Present"
        value={<SlidingNumber value={kpis.present} />}
        icon={UserRoundCheck}
        share={shareOf(kpis.present, kpis.expectedStudents)}
        detail={`Assigned students who tapped in on ${readableDate}, late arrivals included.`}
      />
      <KpiCard
        label="Late"
        value={<SlidingNumber value={kpis.late} />}
        icon={Clock4}
        share={shareOf(kpis.late, kpis.expectedStudents)}
        detail={`Assigned students who tapped in after the cutoff on ${readableDate}.`}
      />
      <KpiCard
        label="Absent"
        value={<SlidingNumber value={kpis.absent} />}
        icon={UserRoundX}
        share={shareOf(kpis.absent, kpis.expectedStudents)}
        detail={`Recorded absences only; ${formatNumber(kpis.noRecord)} students have no tap yet.`}
      />
      <KpiCard label="No classes" value={<SlidingNumber value={kpis.noClasses} />} icon={CalendarOff} detail="No classes on the calendar. Excluded from daily RFID attendance." />
      <KpiCard label="Online / manual" value={<SlidingNumber value={kpis.onlineManual} />} icon={Laptop} detail="Confirm attendance for each subject in Confirm Attendance by Subject." />
    </section>
  )
}
