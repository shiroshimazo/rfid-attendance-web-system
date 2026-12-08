import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

function KpiCardSkeleton() {
  return (
    <Card className="@container/card min-w-0 gap-4">
      <CardHeader>
        <div className="flex h-10 items-center justify-between gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-9 w-20" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-12 w-full" />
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
      <div className="grid grid-flow-col auto-cols-[minmax(12rem,1fr)] gap-4 overflow-x-auto pb-1">
        {Array.from({ length: 6 }, (_, index) => (
          <KpiCardSkeleton key={index} />
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-col items-start">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-4 w-64 max-w-full" />
          <div className="flex w-full flex-wrap gap-x-4 gap-y-1">
            {["w-56", "w-44", "w-40", "w-40", "w-40", "w-72"].map((width, index) => (
              <Skeleton key={index} className={`my-[7px] h-[30px] max-w-full rounded-lg ${width}`} />
            ))}
          </div>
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
