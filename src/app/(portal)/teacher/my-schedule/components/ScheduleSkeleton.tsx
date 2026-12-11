import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

const columns = [
  { name: "Day", heading: "w-6", value: "w-14" },
  { name: "Subject", heading: "w-12", value: "w-16", detail: "w-20" },
  { name: "Section", heading: "w-12", value: "w-12", detail: "w-14" },
  { name: "Campus", heading: "w-14", value: "w-20" },
  { name: "Class Time", heading: "w-16", value: "w-32" },
  { name: "Status", heading: "w-10", value: "h-5 w-14 rounded-md" },
]

export function ScheduleSkeleton() {
  return (
    <>
      <div role="status" className="space-y-1">
        <span className="sr-only">Loading your weekly schedule</span>
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <Card aria-hidden="true" className="min-w-0">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-44 rounded-md" />
          </div>
          <Skeleton className="h-5 w-full max-w-xl" />
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table className="min-w-[680px]">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  {columns.map(column => (
                    <TableHead key={column.name} className="px-4">
                      <Skeleton className={`h-3 ${column.heading}`} />
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 4 }, (_, index) => (
                  <TableRow key={index}>
                    {columns.map(column => (
                      <TableCell key={column.name} className="px-4 py-4">
                        <Skeleton className={`h-4 ${column.value}`} />
                        {column.detail && <Skeleton className={`mt-2 h-4 ${column.detail}`} />}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
