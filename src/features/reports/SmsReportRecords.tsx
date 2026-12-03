"use client"

import { ReportLoadingRow, useReportLoading } from "@/features/reports/ReportLoading"
import { TableFilterSelect, TableSearchInput } from "@/components/TableFilters"
import { useState } from "react"
import { TablePagination } from "@/components/DataTable"
import { Select, SelectContent, SelectItem, SelectValue } from "@/components/ui/Select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import type { ReportsData } from "@/features/reports/Panel"

type SmsRecord = Pick<ReportsData["smsLogs"][number],
  "id" | "studentName" | "studentId" | "attendance_id" | "attendanceDate" | "parent_contact_number" | "sms_status"
> & { created: string; sent: string }

const pageSize = 10

export function SmsReportRecords({ records }: { records: SmsRecord[] }) {
  const pending = useReportLoading()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("All")
  const [page, setPage] = useState(1)
  const term = search.trim().toLowerCase()
  const matches = records.filter(record =>
    (status === "All" || record.sms_status === status) &&
    [record.studentName, record.studentId, record.parent_contact_number].some(value => value.toLowerCase().includes(term))
  )
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visible = matches.slice(start, start + pageSize)
  return <Card className="min-w-0">
    <CardHeader>
      <CardTitle>SMS records</CardTitle>
      <CardDescription>
        The PDF includes all SMS records for these dates. Status does not confirm phone delivery.
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
        <TableSearchInput aria-label="Search by student name, ID, or phone" placeholder="Name, ID, or phone"
          value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} />
        <Select value={status} onValueChange={value => { setStatus(value); setPage(1) }}>
          <TableFilterSelect className="w-44" aria-label={`Status: ${status}`}><SelectValue>{`Status: ${status}`}</SelectValue></TableFilterSelect>
          <SelectContent>
            {["All", "Failed", "Sent", "Pending"].map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {pending || visible.length ? (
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
              <ReportLoadingRow columns={6}>
                {visible.map(sms => (
                  <TableRow key={sms.id}>
                    <TableCell>{sms.studentName}<div className="text-xs text-muted-foreground">{sms.studentId}</div></TableCell>
                    <TableCell>{sms.attendanceDate}<div className="text-xs text-muted-foreground">#{sms.attendance_id}</div></TableCell>
                    <TableCell>{sms.parent_contact_number}</TableCell>
                    <TableCell>{sms.sms_status}</TableCell>
                    <TableCell>{sms.created}</TableCell>
                    <TableCell>{sms.sent}</TableCell>
                  </TableRow>
                ))}
              </ReportLoadingRow>
            </TableBody>
          </Table>
        </div>
      ) : <p className="text-sm text-muted-foreground">{records.length ? "No matching SMS records. Change your search or status." : "No SMS records for these dates."}</p>}
      {!pending && matches.length > 0 && <TablePagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />}
    </CardContent>
  </Card>
}
