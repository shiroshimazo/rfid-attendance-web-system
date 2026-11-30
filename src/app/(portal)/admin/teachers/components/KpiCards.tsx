import { Archive, ClipboardCheck, ClipboardList, UserRoundCheck, UserRoundX, UsersRound } from "lucide-react"

import { SlidingNumber } from "@/components/motion-primitives/SlidingNumber"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import type { TeacherView } from "@/features/teachers/Directory"

export function KpiCards({ teachers }: { teachers: TeacherView[] }) {
  const counts = { active: 0, inactive: 0, archived: 0 }
  for (const teacher of teachers) counts[teacher.status] += 1
  const assigned = teachers.filter(
    (teacher) =>
      teacher.status === "active" &&
      teacher.assignments.some((assignment) => assignment.status === "active")
  ).length

  const cards = [
    {
      label: "Total teachers",
      value: teachers.length,
      icon: UsersRound,
      detail: "Includes archived accounts.",
    },
    {
      label: "Active teachers",
      value: counts.active,
      icon: UserRoundCheck,
      detail: "Teachers with active accounts.",
    },
    {
      label: "Inactive teachers",
      value: counts.inactive,
      icon: UserRoundX,
      detail: "Teachers with inactive accounts.",
    },
    {
      label: "Archived teachers",
      value: counts.archived,
      icon: Archive,
      detail: "Archived accounts kept for history.",
    },
    {
      label: "Assigned teachers",
      value: assigned,
      icon: ClipboardCheck,
      detail: "Active teachers with active assignments.",
    },
    {
      label: "Unassigned teachers",
      value: counts.active - assigned,
      icon: ClipboardList,
      detail: "Active teachers with no active assignments.",
    },
  ]

  return (
    <section
      aria-label="Teacher summary"
      className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3 @7xl/main:grid-cols-6"
    >
      {cards.map(({ label, value, icon: Icon, detail }) => (
        <Card key={label} className="@container/card gap-4">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <Icon aria-hidden className="size-4" />
              {label}
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[16rem]/card:text-3xl">
              <SlidingNumber value={value} />
            </CardTitle>
          </CardHeader>
          <CardFooter className="text-sm text-muted-foreground text-pretty">
            {detail}
          </CardFooter>
        </Card>
      ))}
    </section>
  )
}
