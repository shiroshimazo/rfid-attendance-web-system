import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

const enrollmentValueWidths = ["w-14", "w-20", "w-72", "w-16", "w-24", "w-28"]
const subjectColumnWidths = ["w-2/5", "w-1/4", "w-1/9", "w-1/12", "w-auto"]
const subjectNameWidths = ["w-60", "w-28", "w-72", "w-40", "w-32", "w-52", "w-48", "w-64"]
const subjectDetailWidths = ["w-16", "w-12", "w-28"]

function EnrollmentInformationSkeleton() {
  return (
    <Card aria-hidden="true" className="gap-0 overflow-hidden rounded-2xl py-0">
      <CardHeader className="border-b px-6 py-6">
        <Skeleton className="my-1 h-4 w-44" />
      </CardHeader>
      <CardContent className="grid gap-x-10 gap-y-6 p-6 sm:grid-cols-2 md:px-10 md:py-8 xl:grid-cols-3">
        {enrollmentValueWidths.map(width => (
          <div key={width} className="flex min-w-0 flex-col gap-1">
            <Skeleton className="my-1 h-3 w-24 max-w-full" />
            <Skeleton className={`my-1 h-3 max-w-full ${width}`} />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function EnrolledSubjectRowSkeleton({ subjectNameWidth }: { subjectNameWidth: string }) {
  return (
    <TableRow className="hover:bg-transparent max-md:grid max-md:gap-1 max-md:py-3">
      <TableCell className="px-3 py-3 align-top max-md:p-0">
        <Skeleton className={`my-1 h-3 max-w-full ${subjectNameWidth}`} />
        <Skeleton className="mt-2 h-2.5 w-14 max-w-full" />
      </TableCell>
      <TableCell className="px-3 py-3 align-top max-md:px-0 max-md:py-1">
        <Skeleton className="my-1 h-2.5 w-24 md:hidden" />
        <div className="flex flex-col gap-2 py-1">
          <Skeleton className="h-3 w-40 max-w-full" />
          <Skeleton className="h-3 w-40 max-w-full" />
        </div>
      </TableCell>
      {subjectDetailWidths.map(width => (
        <TableCell key={width} className="px-3 py-3 align-top max-md:p-0">
          <div className="flex items-center gap-2">
            <Skeleton className="h-2.5 w-10 md:hidden" />
            <Skeleton className={`my-1 h-3 max-w-full ${width}`} />
          </div>
        </TableCell>
      ))}
    </TableRow>
  )
}

function EnrolledSubjectsSkeleton() {
  return (
    <Card aria-hidden="true" className="gap-0 overflow-hidden rounded-2xl py-0">
      <CardHeader className="border-b px-6 py-6">
        <Skeleton className="my-1 h-4 w-36" />
      </CardHeader>
      <CardContent className="min-w-0 p-4">
        <Skeleton className="mb-3 inline-block h-5.5 w-12 align-middle" />
        <Table className="table-fixed max-md:block">
          <TableHeader className="max-md:sr-only">
            <TableRow className="hover:bg-transparent">
              {subjectColumnWidths.map(width => (
                <TableHead key={width} className={`px-3 ${width}`}>
                  <Skeleton className="h-2.5 w-16 max-w-full" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="max-md:block">
            {subjectNameWidths.map(width => (
              <EnrolledSubjectRowSkeleton key={width} subjectNameWidth={width} />
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export function EnrollmentSkeleton() {
  return (
    <div role="status" aria-label="Loading enrollment" className="space-y-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
      <EnrollmentInformationSkeleton />
      <EnrolledSubjectsSkeleton />
    </div>
  )
}
