import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

const columns = [
  { name: "Student name", cell: "px-3", bar: "w-24" },
  { name: "Student ID", cell: "hidden px-3 md:table-cell", bar: "w-16" },
  { name: "Program", cell: "hidden px-3 md:table-cell", bar: "h-5 w-12 rounded-md" },
  { name: "Year level", cell: "hidden px-3 lg:table-cell", bar: "w-16" },
  { name: "Section", cell: "hidden px-3 lg:table-cell", bar: "w-12" },
  { name: "Status", cell: "px-3", bar: "h-5 w-28 rounded-md" },
  { name: "Time in", cell: "hidden px-3 sm:table-cell", bar: "w-8" },
  { name: "Time out", cell: "hidden px-3 sm:table-cell", bar: "w-8" },
  { name: "RFID status", cell: "hidden px-3 sm:table-cell", bar: "h-5 w-14 rounded-md" },
]

function SummarySkeleton() {
  return (
    <div className="grid min-w-0 grid-flow-col auto-cols-[minmax(12rem,1fr)] gap-4 overflow-x-auto">
      {["Assigned", "Present", "Late", "Absent", "No classes", "Online"].map((label, index) => (
        <Card key={label} className="gap-4">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 shrink-0" />
              <Skeleton className="h-4 w-20" />
              {index >= 1 && index <= 3 && <Skeleton className="ml-auto h-5 w-12 shrink-0 rounded-md" />}
            </div>
            <Skeleton className="h-8 w-8" />
          </CardHeader>
          <CardFooter className="block space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-2/3" />
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}

function RecordsSkeleton() {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-full max-w-lg" />
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {["w-60", "w-40", "w-44", "w-56", "w-40", "w-40"].map((width, index) => (
            <Skeleton key={index} className={`my-[7px] h-[30px] max-w-full rounded-lg ${width}`} />
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table aria-hidden="true">
            <TableHeader>
              <TableRow className="bg-muted/50">
                {columns.map(column => (
                  <TableHead key={column.name} className={column.cell}><Skeleton className="h-4 w-16" /></TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 6 }, (_, row) => (
                <TableRow key={row}>
                  {columns.map(column => (
                    <TableCell key={column.name} className={column.cell}>
                      <Skeleton className={`h-4 ${column.bar}`} />
                      {column.name === "Status" && <Skeleton className="mt-1 h-4 w-16" />}
                      {column.name === "Student name" && <Skeleton className="mt-1 h-3 w-20 md:hidden" />}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter><Skeleton className="h-5 w-48" /></CardFooter>
    </Card>
  )
}

export default function DailyAttendanceLoading() {
  return (
    <div role="status" aria-label="Loading daily RFID attendance" className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-60 max-w-full" />
        <Skeleton className="h-5 w-full max-w-2xl" />
      </div>
      <Skeleton className="h-7 w-48" />
      <SummarySkeleton />
      <RecordsSkeleton />
    </div>
  )
}
