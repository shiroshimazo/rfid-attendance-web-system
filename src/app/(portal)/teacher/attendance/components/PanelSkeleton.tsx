import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

function KpiCardSkeleton() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-2 h-8 w-20" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-40 max-w-full" />
      </CardContent>
    </Card>
  )
}

export function PanelSkeleton({ daily = false }: { daily?: boolean }) {
  const filters = (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-9 w-full" />
      ))}
    </div>
  )

  return (
    <div
      aria-busy="true"
      aria-label="Loading attendance"
      className="flex flex-col gap-4 md:gap-6"
    >
      <div className={daily
        ? "grid min-w-0 grid-flow-col auto-cols-[minmax(12rem,1fr)] gap-4 overflow-x-auto"
        : "grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4"}>
        {Array.from({ length: daily ? 6 : 4 }, (_, index) => (
          <KpiCardSkeleton key={index} />
        ))}
      </div>

      {!daily && filters}
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-4 w-64" />
          {daily && filters}
        </CardHeader>
        <CardContent className="space-y-2">
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} className="h-11 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
