"use client"

import { useState } from "react"
import { TablePagination } from "@/components/DataTable"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { useQuery } from "@tanstack/react-query"
import { subjectReportQuery } from "@/features/reports/SubjectReportQuery"
import type { SubjectSession } from "@/features/reports/SubjectBreakdown"
import type { ReportsRange } from "@/features/reports/Range"
import { TableCardSkeleton } from "@/features/reports/PanelSkeleton"
import { DataErrorCard } from "@/components/DataErrorCard"

function subjectKey(row: SubjectSession) {
  return JSON.stringify([row.course_code, row.course_name])
}

export function AttendanceBySubjectTable({ range }: { range: ReportsRange }) {
  const { data: rows, error } = useQuery(subjectReportQuery(range))
  const [subject, setSubject] = useState("all")
  const [page, setPage] = useState(1)
  if (error) return <DataErrorCard title="Report data could not be loaded" message={error.message} />
  if (!rows) return <TableCardSkeleton title="Attendance by subject" columns={Array<string>(6).fill("")} multiline />
  const subjects = [...new Map(rows.map(row => [subjectKey(row), `${row.course_code} — ${row.course_name}`])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))
  const selectedSubject = subjects.some(([key]) => key === subject) ? subject : "all"
  const sessions = selectedSubject === "all" ? rows : rows.filter(row => subjectKey(row) === selectedSubject)
  const pageCount = Math.max(1, Math.ceil(sessions.length / 10))
  const currentPage = Math.min(page, pageCount)
  const visible = sessions.slice((currentPage - 1) * 10, currentPage * 10)

  return <Card data-print="block">
    <CardHeader>
      <CardTitle>Attendance by subject</CardTitle>
      <CardDescription>Subject attendance is teacher-confirmed as Present, Late or Absent.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <Select value={selectedSubject} onValueChange={value => { setSubject(value); setPage(1) }}>
        <SelectTrigger aria-label="Filter by subject" className="w-full sm:w-80"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All subjects</SelectItem>
          {subjects.map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="rounded-lg border">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Date / scheduled session</TableHead>
            <TableHead>Subject / teacher</TableHead>
            <TableHead>Section / campus</TableHead>
            <TableHead>Present</TableHead><TableHead>Late</TableHead><TableHead>Absent</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {!visible.length && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No teacher confirmations in this range.</TableCell></TableRow>}
            {visible.map(row => <TableRow key={row.key}>
              <TableCell>{row.attendance_date}<br />{row.time_start}–{row.time_end} PHT</TableCell>
              <TableCell>{row.course_code} — {row.course_name}<br /><span className="text-muted-foreground">{row.teacher_name}</span></TableCell>
              <TableCell>{row.program_code} {row.year_level}<br />{row.section} · {row.campus}</TableCell>
              <TableCell className="tabular-nums">{row.present}</TableCell>
              <TableCell className="tabular-nums">{row.late}</TableCell>
              <TableCell className="tabular-nums">{row.absent}</TableCell>
            </TableRow>)}
          </TableBody>
        </Table>
      </div>
      {sessions.length > 0 && <TablePagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />}
    </CardContent>
  </Card>
}
