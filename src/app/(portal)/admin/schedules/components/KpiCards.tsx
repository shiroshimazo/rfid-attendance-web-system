import type { ReactNode } from "react"

import {
  CalendarClock,
  Sunrise,
  Sunset,
  Timer,
  type LucideIcon,
} from "lucide-react"

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { pilotSections } from "@/features/academic/Pilot"
import type { ScheduleKpis } from "@/features/schedules/Schema"
import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import { formatNumber } from "@/lib/Format"

function KpiCard({
  label,
  value,
  icon: Icon,
  detail,
}: {
  label: string
  value: ReactNode
  icon: LucideIcon
  detail: string
}) {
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
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground text-pretty">
        {detail}
      </CardFooter>
    </Card>
  )
}

export function KpiCards({ kpis }: { kpis: ScheduleKpis }) {
  return (
    <section
      aria-label="Schedule summary"
      className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4"
    >
      <KpiCard
        label="Scheduled sections"
        value={<SlidingNumber value={kpis.sectionsScheduled} />}
        icon={CalendarClock}
        detail={`Of ${formatNumber(pilotSections.length)} pilot sections. Unscheduled sections have no late cutoff.`}
      />
      <KpiCard
        label="Morning sections"
        value={<SlidingNumber value={kpis.morningSections} />}
        icon={Sunrise}
        detail="Classes starting before 12:00 PM (PHT)."
      />
      <KpiCard
        label="Afternoon sections"
        value={<SlidingNumber value={kpis.afternoonSections} />}
        icon={Sunset}
        detail="Classes starting at or after 12:00 PM (PHT)."
      />
      <KpiCard
        label="Average grace"
        value={
          <SlidingNumber
            value={kpis.averageGrace}
            decimalPlaces={Number.isInteger(kpis.averageGrace) ? 0 : 1}
            suffix=" min"
          />
        }
        icon={Timer}
        detail="Average grace period in minutes. Pilot default: 15 minutes."
      />
    </section>
  )
}
