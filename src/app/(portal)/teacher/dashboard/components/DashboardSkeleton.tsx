import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"

const heatmapWeekCount = 12
const heatmapDayCount = 7
const skeletonRowCount = 6

function KpiCardSkeleton() {
  return (
    <Card className="h-full gap-4">
      <CardHeader>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-2 h-8 w-16" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-40 max-w-full" />
        <Skeleton className="mt-1 h-3 w-20" />
      </CardContent>
    </Card>
  )
}

function TrendCardSkeleton() {
  return (
    <Card className="@container/chart h-full min-w-0 lg:col-span-2">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
          <Skeleton className="h-8 w-56 max-w-full shrink-0 rounded-lg" />
        </div>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col justify-center gap-4">
        <div className="flex gap-2" aria-hidden="true">
          <div className="flex flex-col justify-between gap-1 py-0.5">
            {Array.from({ length: heatmapDayCount }, (_, index) => (
              <Skeleton key={index} className="h-3.5 w-6" />
            ))}
          </div>
          <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${heatmapWeekCount}, minmax(0, 1fr))` }}>
            {Array.from({ length: heatmapWeekCount * heatmapDayCount }, (_, index) => (
              <Skeleton key={index} className="h-3.5 w-full rounded-[4px]" />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-28" />
        </div>
      </CardContent>
    </Card>
  )
}

function RadarCardSkeleton() {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-2 h-4 w-48 max-w-full" />
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex items-center gap-4">
          <Skeleton className="size-36 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2.5">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex items-center gap-2">
                <Skeleton className="size-2.5 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-6" />
                <Skeleton className="h-4 w-10" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AssignedTableSkeleton() {
  const headerWidths = ["w-36", "w-20", "w-16", "w-24", "w-16", "w-16", "w-20"]
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-56" />
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-x-3">
          <Skeleton className="my-[7px] h-[30px] w-60 max-w-full rounded-lg" />
          <Skeleton className="my-[7px] h-[30px] w-44 max-w-full rounded-lg" />
          <Skeleton className="my-[7px] h-[30px] w-44 max-w-full rounded-lg" />
        </div>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                {headerWidths.map(width => (
                  <TableHead key={width}><Skeleton className={`h-4 ${width} max-w-full`} /></TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: skeletonRowCount }, (_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton className="h-4 w-32 max-w-full" />
                    <Skeleton className="mt-1 h-3 w-16" />
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-28 max-w-full rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-14 rounded-full" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Skeleton className="h-4 w-40" />
      </CardContent>
    </Card>
  )
}

/** Mirrors the teacher dashboard layout so the page does not shift once data lands. */
export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-4 md:gap-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      <div aria-hidden="true" className="flex flex-col gap-4 md:gap-6">
        <div className="space-y-1">
          <Skeleton className="h-8 w-52 max-w-full" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>

        <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <KpiCardSkeleton key={index} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 md:gap-6">
          <TrendCardSkeleton />
          <RadarCardSkeleton />
        </div>

        <AssignedTableSkeleton />
      </div>
    </div>
  )
}
