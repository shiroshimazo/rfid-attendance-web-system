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
    <>
      <Badge variant="secondary" className="mb-3">Active</Badge>
      <Table role="table" aria-label="Current enrolled subjects" className="max-md:block">
        <TableHeader role="rowgroup" className="max-md:sr-only">
          <TableRow role="row">
            {["Subject", "Weekly schedule", "Room", "Section", "Teacher"].map(label => (
              <TableHead key={label} scope="col" className="px-3 text-xs text-muted-foreground">{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody role="rowgroup" className="max-md:block">
          {[...groups.entries()].map(([key, meetings]) => {
            const [subject] = meetings
            const details = [
              ["Room", roomForSection(subject.section) ?? "Not assigned"],
              ["Section", subject.section],
              ["Teacher", subject.teacher?.full_name ?? "Unavailable"],
            ]
            return (
              <TableRow key={key} role="row" className="hover:bg-transparent max-md:grid max-md:gap-1 max-md:py-3">
                <TableHead role="rowheader" scope="row" className="h-auto px-3 py-3 align-top wrap-anywhere whitespace-normal max-md:p-0">
                  {subject.course?.course_name ?? "Not recorded"}
                  <span className="block text-xs font-normal text-muted-foreground">{subject.course?.course_code ?? "Not recorded"}</span>
                </TableHead>
                <TableCell role="cell" className="px-3 py-3 align-top whitespace-normal max-md:px-0 max-md:py-1">
                  <span aria-hidden="true" className="block text-xs text-muted-foreground md:hidden">Weekly schedule</span>
                  <ul>
                    {meetings.map(meeting => (
                      <li key={meeting.id}>
                        {weekdayLabels[meeting.day_of_week] ?? "Day unavailable"} {formatClockTime(meeting.time_start)} – {formatClockTime(meeting.time_end)}
                      </li>
                    ))}
                  </ul>
                </TableCell>
                {details.map(([label, value]) => (
                  <TableCell key={label} role="cell" className="px-3 py-3 align-top wrap-anywhere whitespace-normal max-md:p-0">
                    <span aria-hidden="true" className="mr-2 text-xs text-muted-foreground md:hidden">{label}</span>
                    {value}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </>
  )
}
