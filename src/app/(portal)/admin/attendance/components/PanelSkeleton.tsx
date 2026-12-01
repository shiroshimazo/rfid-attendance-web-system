import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

function KpiCardSkeleton() {
  return (
    <Card className="min-w-0 gap-2 py-3">
      <CardHeader className="px-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-2 h-8 w-20" />
      </CardHeader>
      <CardContent className="px-3">
        <Skeleton className="h-4 w-full" />
      </CardContent>
    </Card>
  )
}

export function PanelSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading attendance"
      className="flex flex-col gap-4 md:gap-6"
    >
      <div className="grid grid-flow-col auto-cols-[minmax(8.5rem,1fr)] gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 6 }, (_, index) => (
          <KpiCardSkeleton key={index} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-8 w-full" />
            ))}
          </div>
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} className="h-11 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
