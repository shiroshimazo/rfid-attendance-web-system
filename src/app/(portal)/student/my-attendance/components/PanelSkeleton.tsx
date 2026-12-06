import { Card, CardAction, CardContent, CardFooter, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

function SummarySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
      {["present", "late", "absent", "rate"].map(metric => (
        <Card key={metric} className="gap-4">
          <CardHeader>
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-9 w-16" />
            {metric !== "rate" && <CardAction><Skeleton className="h-5 w-12" /></CardAction>}
          </CardHeader>
          <CardFooter><Skeleton className="h-5 w-48 max-w-full" /></CardFooter>
        </Card>
      ))}
    </div>
  )
}

function BreakdownSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-5 w-48" />
      </CardHeader>
      <CardContent className="@container">
        <div className="mx-auto grid max-w-md items-center gap-6 @min-[640px]:max-w-3xl @min-[640px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="grid aspect-square place-items-center">
            <Skeleton className="aspect-square w-4/5 rounded-full" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex justify-between gap-4">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-24" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function TableSkeleton({ subject }: { subject: boolean }) {
  const columns = subject
    ? ["", "", "", "", "", ""]
    : ["", "", "hidden sm:block", "hidden sm:block", "hidden md:block", "hidden md:block", "max-w-8"]
  return (
    <div className="overflow-hidden rounded-lg border">
      {Array.from({ length: subject ? 2 : 5 }, (_, row) => (
        <div key={row} className={`flex items-center gap-3 px-3 ${row === 0 ? "h-10 border-b bg-muted/40" : "border-b py-3 last:border-0"}`}>
          {columns.map((visibility, column) => (
            <div key={column} className={`min-w-0 flex-1 space-y-2 ${visibility}`}>
              <Skeleton className="h-4 w-20 max-w-full" />
              {subject && row > 0 && <Skeleton className="h-3 w-28 max-w-full" />}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function HistorySkeleton({ subject = false }: { subject?: boolean }) {
  const filterWidths = subject ? ["w-60", "w-40", "w-36", "w-72"] : ["w-48", "w-44"]
  return (
    <Card className="min-w-0">
      <CardHeader>
        <Skeleton className="h-4 w-40" />
        <Skeleton className={subject ? "h-5 w-full max-w-3xl" : "h-5 w-40"} />
      </CardHeader>
      <CardContent className={subject ? "space-y-4" : "space-y-3"}>
        {subject && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-1 rounded-lg border p-4">
                <Skeleton className="h-5 w-20 max-w-full" />
                <Skeleton className="h-7 w-12" />
              </div>
            ))}
          </div>
        )}
        <div className={subject ? "flex flex-wrap gap-x-4 gap-y-1" : "flex flex-wrap gap-2"}>
          {filterWidths.map(width => <Skeleton key={width} className={`h-9 max-w-full ${width}`} />)}
        </div>
        <TableSkeleton subject={subject} />
        {subject && <Skeleton className="h-5 w-80 max-w-full" />}
      </CardContent>
      {!subject && <CardFooter><Skeleton className="h-5 w-48 max-w-full" /></CardFooter>}
    </Card>
  )
}

export function PanelSkeleton() {
  return (
    <div role="status" aria-label="Loading attendance" aria-busy="true" className="flex flex-col gap-4 md:gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
      <Skeleton className="h-8 w-32" />
      <SummarySkeleton />
      <BreakdownSkeleton />
      <HistorySkeleton />
      <HistorySkeleton subject />
    </div>
  )
}
