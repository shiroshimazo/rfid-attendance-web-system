import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

const dateColumnCount = 7
const skeletonRowCount = 6

export default function ConfirmAttendanceLoading() {
  return (
    <div role="status" aria-label="Loading attendance by subject" className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <Skeleton className="h-8 w-96 max-w-full" />
      <div aria-hidden="true" className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="my-[7px] h-[30px] w-72 max-w-full rounded-lg" />
          </div>
          <div className="w-80 max-w-full space-y-1">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="my-[7px] h-[30px] w-full rounded-lg" />
          </div>
        </div>
        <Skeleton className="my-[7px] h-[30px] w-60 max-w-full rounded-lg" />
        <Skeleton className="h-5 w-full max-w-[30rem]" />
        <div className="overflow-hidden rounded-md border">
          <Table className="min-w-[72rem] table-fixed">
            <TableHeader><TableRow>
              <TableHead className="w-28"><Skeleton className="h-4 w-24" /></TableHead>
              <TableHead className="w-36"><Skeleton className="h-4 w-24" /></TableHead>
              {Array.from({ length: dateColumnCount }, (_, index) => (
                <TableHead key={index} className="border-r text-center"><Skeleton className="mx-auto h-4 w-24 max-w-full" /></TableHead>
              ))}
            </TableRow></TableHeader>
            <TableBody>
              {Array.from({ length: skeletonRowCount }, (_, row) => (
                <TableRow key={row} className="h-18">
                  <TableCell className="w-28 text-right"><Skeleton className="ml-auto h-4 w-16" /></TableCell>
                  <TableCell className="w-36"><Skeleton className="h-4 w-28 max-w-full" /></TableCell>
                  {Array.from({ length: dateColumnCount }, (_, column) => (
                    <TableCell key={column} className="border-r text-center">
                      {column === 1 ? <Skeleton className="mx-auto size-5" /> : <Skeleton className="mx-auto h-4 w-14 max-w-full" />}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end gap-1">
          <Skeleton className="h-9 w-24 rounded-lg" />
          {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="size-9 rounded-lg" />)}
          <Skeleton className="h-9 w-16 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
