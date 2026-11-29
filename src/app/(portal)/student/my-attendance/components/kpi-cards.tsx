import type { ReactNode } from "react"

import {
  Clock4,
  Percent,
  UserRoundCheck,
  UserRoundX,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { StudentAttendanceKpis } from "@/features/attendance/student-attendance"
import { SlidingNumber } from "@/components/motion-primitives/sliding-number"
import { formatPercent } from "@/lib/format"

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

export function KpiCards({ kpis }: { kpis: StudentAttendanceKpis }) {
  const denominator = kpis.totalPresent + kpis.totalAbsent

  return (
    <section
      aria-label="Personal attendance summary"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4"
    >
      <KpiCard
        label="Days Present"
        value={<SlidingNumber value={kpis.totalPresent} />}
        icon={UserRoundCheck}
        share={
          denominator > 0
            ? formatPercent((kpis.totalPresent / denominator) * 100)
            : undefined
        }
        detail="Includes late arrivals."
      />
      <KpiCard
        label="Days Late"
        value={<SlidingNumber value={kpis.totalLate} />}
        icon={Clock4}
        share={
          kpis.totalPresent > 0
            ? formatPercent((kpis.totalLate / kpis.totalPresent) * 100)
            : undefined
        }
        detail="After the cutoff. Included in days present."
      />
      <KpiCard
        label="Days Absent"
        value={<SlidingNumber value={kpis.totalAbsent} />}
        icon={UserRoundX}
        share={
          denominator > 0
            ? formatPercent((kpis.totalAbsent / denominator) * 100)
            : undefined
        }
        detail="Recorded absences only."
      />
      <KpiCard
        label="Attendance rate"
        value={kpis.attendanceRate === null ? "—" : <SlidingNumber value={kpis.attendanceRate} decimalPlaces={1} suffix="%" />}
        icon={Percent}
        detail="Present / (present + absent). Includes late arrivals."
      />
    </section>
  )
}
