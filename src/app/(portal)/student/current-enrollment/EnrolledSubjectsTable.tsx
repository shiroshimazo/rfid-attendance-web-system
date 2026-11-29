import { Badge } from "@/components/ui/Badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { roomForSection } from "@/features/academic/Pilot"
import type { SubjectSchedule } from "@/features/subject-attendance/Model"
import { formatClockTime } from "@/lib/Format"

const weekdayLabels = ["Sun", "Mon", "Tues", "Wed", "Thurs", "Fri", "Sat"]

export function EnrolledSubjectsTable({ schedules }: { schedules: SubjectSchedule[] }) {
  const groups = new Map<string, SubjectSchedule[]>()
  for (const schedule of schedules) {
    const key = JSON.stringify([
      schedule.course_id, schedule.teacher_id, schedule.program_id,
      schedule.year_level, schedule.section, schedule.campus,
    ])
    const group = groups.get(key) ?? []
    group.push(schedule)
    groups.set(key, group)
  }

  return (
    <Table aria-label="Current enrolled subjects" className="min-w-[1100px]">
      <TableHeader>
        <TableRow>
          {["Section", "Subject Code", "Subject", "Day", "Time", "Frequency", "Room", "Teacher", "Status"].map(label => (
            <TableHead key={label} scope="col" className="px-3 text-xs text-muted-foreground">{label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      {[...groups.entries()].map(([key, group]) => (
        <TableBody key={key} className="border-b last:border-b-0">
          {group.map((schedule, index) => (
            <TableRow key={schedule.id} className="border-0 hover:bg-transparent">
              {index === 0 && <>
                <TableCell rowSpan={group.length} className="px-3">{schedule.section}</TableCell>
                <TableCell rowSpan={group.length} className="px-3">{schedule.course?.course_code ?? "Not recorded"}</TableCell>
                <TableCell rowSpan={group.length} className="min-w-48 max-w-64 whitespace-normal px-3">{schedule.course?.course_name ?? "Not recorded"}</TableCell>
              </>}
              <TableCell className="px-3 py-1">{weekdayLabels[schedule.day_of_week] ?? "—"}</TableCell>
              <TableCell className="px-3 py-1 tabular-nums">{formatClockTime(schedule.time_start)} – {formatClockTime(schedule.time_end)}</TableCell>
              <TableCell className="px-3 py-1">Weekly</TableCell>
              <TableCell className="px-3 py-1">{roomForSection(schedule.section) ?? "Not assigned"}</TableCell>
              {index === 0 && <>
                <TableCell rowSpan={group.length} className="max-w-48 whitespace-normal px-3">{schedule.teacher?.full_name ?? "Unavailable"}</TableCell>
                <TableCell rowSpan={group.length} className="px-3"><Badge variant="secondary" className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">Active</Badge></TableCell>
              </>}
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  )
}
