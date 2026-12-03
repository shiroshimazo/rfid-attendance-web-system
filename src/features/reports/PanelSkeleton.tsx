import type { ReactNode } from "react"

import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

export function ReportsHeaderSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-busy="true" aria-label="Loading report controls" className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0 space-y-1">
        <Skeleton aria-hidden="true" className="h-8 w-24" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <div aria-hidden="true" className="flex w-full max-w-full flex-wrap items-end gap-2 sm:w-auto">
        <div className="w-full sm:w-[19rem]"><Skeleton className={compact ? "my-[7px] h-[30px] w-72 max-w-full rounded-lg" : "h-11 w-full rounded-lg"} /></div>
        <Skeleton className={compact ? "my-[7px] h-[30px] w-28" : "h-11 w-28"} />
      </div>
    </div>
  )
}

export function KpiCardSkeleton() {
  return (
    <Card className="@container/card min-w-0 gap-4">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Skeleton className="size-4 shrink-0" />
          <Skeleton className="h-5 w-36 max-w-full" />
        </CardDescription>
        <Skeleton className="h-8 w-20 @[16rem]/card:h-9" />
      </CardHeader>
      <CardFooter>
        <div className="w-full space-y-1">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </CardFooter>
    </Card>
  )
}

function PaginationSkeleton() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <Skeleton className="h-5 w-48 max-w-full" />
      <div className="flex items-center gap-2">
        <Skeleton className="size-8" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="size-8" />
      </div>
    </div>
  )
}

export function TableSkeleton({ columns, multiline = false }: { columns: string[]; multiline?: boolean }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table aria-hidden="true">
        <TableHeader>
          <TableRow className="bg-muted/50">
            {columns.map((className, index) => (
              <TableHead key={index} className={className}><Skeleton className="h-4 w-full min-w-10" /></TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 3 }, (_, row) => (
            <TableRow key={row}>
              {columns.map((className, column) => (
                <TableCell key={column} className={className}>
                  <Skeleton className="my-1 h-5 w-full min-w-10" />
                  {multiline && <Skeleton className="mt-1 h-4 w-3/4" />}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function TableCardSkeleton({ title, columns, multiline, children }: {
  title: string; columns: string[]; multiline?: boolean; children?: ReactNode
}) {
  return (
    <Card aria-label={`Loading ${title}`} className="min-w-0">
      <CardHeader>
        <Skeleton aria-hidden="true" className="h-4 w-52 max-w-full" />
        <div className="space-y-1"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
        <TableSkeleton columns={columns} multiline={multiline} />
      </CardContent>
      <CardFooter><PaginationSkeleton /></CardFooter>
    </Card>
  )
}

export function ChartCardSkeleton({ status = false, breakdown = false, admin = false }: { status?: boolean; breakdown?: boolean; admin?: boolean }) {
  return (
    <Card aria-label={`Loading ${status ? "Attendance Status" : breakdown ? "Attendance by Program" : "Attendance Summary"}`} className="min-w-0">
      <CardHeader className="has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]">
        <Skeleton aria-hidden="true" className="h-4 w-44 max-w-full" />
        <Skeleton className="h-5 w-full" />
        {breakdown && <CardAction><Skeleton className="h-9 w-40 rounded-lg" /></CardAction>}
      </CardHeader>
      <CardContent className={status ? "flex flex-col gap-4" : undefined}>
        {admin ? <Skeleton className={breakdown ? "h-64 w-full" : "h-[158px] w-full"} /> : <>
          <Skeleton className={status ? "mx-auto aspect-square w-full max-w-[300px] rounded-full" : "h-64 w-full"} />
          {status && <div className="mx-auto grid w-full max-w-sm gap-2.5">
            {Array.from({ length: 3 }, (_, index) => <div key={index} className="flex items-center gap-2">
              <Skeleton className="size-2.5 shrink-0 rounded-full" />
              <Skeleton className="h-5 flex-1" />
              <Skeleton className="h-5 w-8" />
              <Skeleton className="h-4 w-14" />
            </div>)}
          </div>}
        </>}
      </CardContent>
    </Card>
  )
}

export function SubjectSummarySkeleton({ teacher = false }: { teacher?: boolean }) {
  return teacher ? <>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => <div key={index} className="rounded-lg border p-4">
        <Skeleton className="h-5 w-20 max-w-full" /><Skeleton className="mt-1 h-7 w-16 max-w-full" />
      </div>)}
    </div>
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_auto_160px_150px_auto]">
      {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-10 w-full min-w-24" />)}
    </div>
  </> : <Skeleton className="h-6 w-full max-w-2xl" />
}

const adminTableLayout = {
  subject: { title: "Attendance by subject", search: "Subject or teacher", controls: ["w-64", "w-72"] },
  section: { title: "Attendance by section", search: "Program or section", controls: Array<string>(4).fill("w-40") },
  recent: { title: "Recent attendance", search: "Name or section", controls: Array<string>(4).fill("w-40") },
  sms: { title: "SMS records", search: "Name, ID, or phone", controls: ["w-44"] },
}

const sectionColumns = ["px-3", "px-3", "px-3", "px-3", "hidden px-3 md:table-cell",
  "hidden px-3 lg:table-cell", "hidden px-3 lg:table-cell", "hidden px-3 lg:table-cell", "px-3"]

export function AdminTableSkeleton({ card }: { card: keyof typeof adminTableLayout }) {
  const { title, search, controls } = adminTableLayout[card]
  return <Card aria-busy="true" aria-label={`Loading ${title}`}>
    <CardHeader>
      <Skeleton className="h-4 w-fit max-w-full"><span className="invisible font-semibold">{title}</span></Skeleton>
      <Skeleton className="h-5 w-96 max-w-full" />
    </CardHeader>
    <CardContent className="space-y-4">
      <div aria-hidden="true" className="flex flex-wrap items-start gap-x-4 gap-y-1">
        <Skeleton className="my-[7px] h-[30px] max-w-full rounded-lg pl-[41px] pr-6 text-base md:text-sm">
          <span className="invisible">{search}</span>
        </Skeleton>
        {controls.map((width, index) => <Skeleton key={index} className={`my-[7px] h-[30px] max-w-full rounded-lg ${width}`} />)}
      </div>
      {card === "section" && <TableSkeleton columns={sectionColumns} />}
      {card === "subject" && <TableSkeleton columns={Array<string>(6).fill("")} multiline />}
      {card === "recent" && <Skeleton className="h-[158px] w-full" />}
      {card === "sms" && <Skeleton className="h-5 w-52 max-w-full" />}
    </CardContent>
    {card === "section" && <CardFooter><PaginationSkeleton /></CardFooter>}
  </Card>
}

export function ReportsPanelSkeleton({ role }: { role: "admin" | "teacher" }) {
  const admin = role === "admin"
  const subjectColumns = Array<string>(6).fill("")
  const teacherSectionColumns = sectionColumns.filter((_, index) => index !== 7)

  return (
    <div aria-busy="true" aria-label="Loading reports" className="flex min-w-0 flex-col gap-4 md:gap-6">
      {!admin && <div aria-hidden="true" className="space-y-1">
        <Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3 md:hidden" />
      </div>}
      <Skeleton aria-hidden="true" className="h-7 w-44 max-w-full" />
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <KpiCardSkeleton key={index} />)}
      </div>
      {!admin && <CalendarExceptionsSkeleton />}
      <div className={admin ? "grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2" : "grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-3"}>
        {admin ? <ChartCardSkeleton admin /> : <div className="min-w-0 lg:col-span-2"><ChartCardSkeleton /></div>}
        <ChartCardSkeleton status admin={admin} />
      </div>
      {admin && <ChartCardSkeleton breakdown admin />}
      {admin ? <>
        <AdminTableSkeleton card="section" />
        <AdminTableSkeleton card="subject" />
        <AdminTableSkeleton card="recent" />
        <AdminTableSkeleton card="sms" />
      </> : <>
        <TableCardSkeleton title="Attendance by Section" columns={teacherSectionColumns} />
        <TableCardSkeleton title="Subject Attendance" columns={subjectColumns} multiline><SubjectSummarySkeleton teacher /></TableCardSkeleton>
        <TableCardSkeleton title="Recent Attendance Logs" columns={["px-3", "px-3", "hidden px-3 md:table-cell", "hidden px-3 lg:table-cell", "hidden px-3 lg:table-cell", "px-3", "hidden px-3 sm:table-cell"]} multiline />
      </>}
    </div>
  )
}

export function CalendarExceptionsSkeleton() {
  return (
<Card aria-label="Loading Calendar exceptions" className="min-w-0">
        <CardHeader>
          <Skeleton aria-hidden="true" className="h-4 w-40 max-w-full" />
          <div className="space-y-1"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
        </CardHeader>
        <CardContent><TableSkeleton columns={Array<string>(4).fill("")} /></CardContent>
      </Card>
  )
}
