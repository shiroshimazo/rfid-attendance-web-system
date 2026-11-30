import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { formatReportTimestamp, type ReportsData } from "@/features/reports/Panel"

/** Server-only admin report preview; full records are included in the PDF. */
export function SmsReportRecords({ records, total }: { records: ReportsData["smsLogs"]; total: number }) {
  return <Card className="min-w-0">
    <CardHeader>
      <CardTitle>SMS records</CardTitle>
      <CardDescription>
        Showing {records.length} of {total} notifications for this attendance range. Export PDF includes all records. Status does not confirm phone delivery.
      </CardDescription>
    </CardHeader>
    <CardContent>
      {records.length ? (
        <div className="rounded-lg border">
          <Table className="min-w-4xl table-fixed [&_td]:whitespace-normal [&_td]:wrap-anywhere">
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Parent phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Sent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map(sms => (
                <TableRow key={sms.id}>
                  <TableCell>{sms.studentName}<div className="text-xs text-muted-foreground">{sms.studentId}</div></TableCell>
                  <TableCell>{sms.attendanceDate}<div className="text-xs text-muted-foreground">#{sms.attendance_id}</div></TableCell>
                  <TableCell>{sms.parent_contact_number}</TableCell>
                  <TableCell>{sms.sms_status}</TableCell>
                  <TableCell>{formatReportTimestamp(sms.created_at)}</TableCell>
                  <TableCell>{sms.sent_at ? formatReportTimestamp(sms.sent_at) : "Not recorded"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : <p className="text-sm text-muted-foreground">No SMS records for this attendance range.</p>}
    </CardContent>
  </Card>
}
