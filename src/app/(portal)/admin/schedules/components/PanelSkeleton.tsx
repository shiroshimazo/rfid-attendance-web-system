import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

function KpiCardSkeleton() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-2 h-8 w-16" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-44" />
      </CardContent>
    </Card>
  )
}

/** Mirrors the panel layout so the page does not shift once data lands. */
export function PanelSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading schedules"
      className="flex flex-col gap-4 md:gap-6"
    >
      <div className="space-y-1" aria-hidden="true">
        <Skeleton className="h-8 w-56 max-w-full motion-reduce:animate-none" />
        <Skeleton className="h-5 w-full max-w-96 motion-reduce:animate-none" />
      </div>
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <KpiCardSkeleton key={index} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-8 w-32" />
          </div>
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} className="h-11 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
