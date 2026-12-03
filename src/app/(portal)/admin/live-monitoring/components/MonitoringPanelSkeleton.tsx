import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

/**
 * Mirrors the monitoring table card, so a new date range swaps only the table
 * and the surrounding panel keeps its shape while the records are read.
 */
export function MonitoringPanelSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading student taps">
      <CardHeader className="flex flex-col items-start">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <div className="flex w-full flex-wrap items-end gap-x-4 gap-y-2">
          {["w-56", "w-48", "w-40", "w-40", "w-72"].map((width, index) => (
            <div key={index} className={`grid max-w-full gap-1 ${width}`}>
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="my-[7px] h-[30px] rounded-lg" />
            </div>
          ))}
          <Skeleton className="my-[7px] h-[30px] w-28 rounded-lg" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 rounded-lg border p-3">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Skeleton className="h-4 w-40" />
      </CardFooter>
    </Card>
  )
}
