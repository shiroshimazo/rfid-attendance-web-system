import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

export default function SubjectAttendanceLoading() {
  return (
    <div role="status" aria-label="Loading subject attendance" className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-56 max-w-full" />
        <Skeleton className="h-5 w-full max-w-lg" />
      </div>
      <div aria-hidden="true" className="min-w-0 space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {["Present", "Late", "Absent", "Attendance rate"].map(label => (
            <div key={label} className={`min-w-0 rounded-lg border p-4 ${label === "Attendance rate" ? "bg-muted/50" : "bg-card"}`}>
              <Skeleton className={`h-5 max-w-full ${label === "Attendance rate" ? "w-24" : "w-12"}`} />
              <Skeleton className={`mt-1 h-7 max-w-full ${label === "Attendance rate" ? "w-40" : "w-5"}`} />
            </div>
          ))}
        </div>
        <Card className="min-w-0">
          <CardHeader>
            <Skeleton className="h-4 w-40 max-w-full" />
            <Skeleton className="h-5 w-full max-w-sm" />
            <Skeleton className="h-5 w-full max-w-3xl" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
              {["w-60", "w-40", "w-36", "w-32", "w-72"].map(width => (
                <Skeleton key={width} className={`my-[7px] h-[30px] max-w-full rounded-lg ${width}`} />
              ))}
            </div>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    {["w-24", "w-28", "w-16", "w-32", "w-14", "w-10"].map(width => (
                      <TableHead key={width}><Skeleton className={`h-4 ${width}`} /></TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={6} className="h-32">
                      <Skeleton className="mx-auto h-4 w-2/3 max-w-md" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
            <Skeleton className="h-5 w-full max-w-md" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
