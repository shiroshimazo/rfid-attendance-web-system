import { ReportLoadingRow } from "./ReportLoading"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card"
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/Table"
import { AttendanceStatusBadge } from "@/components/AttendanceStatusBadge"
import type { ReportCalendarException } from "@/features/reports/CalendarModel"

export function CalendarExceptions({ rows }: { rows: ReportCalendarException[] }) {
  if (!rows.length) return null
  const count = (status: ReportCalendarException["status"]) => rows.filter(row => row.status === status).reduce((total, row) => total + row.students, 0)
  return <Card><CardHeader><CardTitle>Calendar exceptions</CardTitle><CardDescription>No classes: {count("NoClasses")} student-days. Online / manual: {count("OnlineManual")} student-days. These days are excluded from daily RFID rates. Past dates use saved campuses. Teachers confirm online attendance separately.</CardDescription></CardHeader><CardContent>
    <Table tabIndex={0} aria-label="Calendar attendance exceptions" className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"><TableHeader><TableRow>{["Date", "Campus", "Calendar state", "Affected students"].map(label => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody><ReportLoadingRow columns={4}>{rows.map(row => <TableRow key={JSON.stringify([row.date, row.campus, row.status])}><TableCell className="tabular-nums">{row.date}</TableCell><TableCell>{row.campus}</TableCell><TableCell><AttendanceStatusBadge status={row.status} /></TableCell><TableCell className="tabular-nums">{row.students}</TableCell></TableRow>)}</ReportLoadingRow></TableBody></Table>
  </CardContent></Card>
}
