import { Card, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { CreditsCardSkeleton } from "./components/CreditsCardSkeleton"
import { EmptySmsLogs } from "./components/EmptySmsLogs"

export default function Loading() {
  return <div role="status" aria-label="Loading SMS logs" className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
    <div className="space-y-1">
      <Skeleton className="h-8 w-28 motion-reduce:animate-none" />
      <Skeleton className="h-5 w-full max-w-md motion-reduce:animate-none" />
    </div>
    <CreditsCardSkeleton />
    <Card className="min-w-0">
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Skeleton className="h-9 w-64 max-w-full motion-reduce:animate-none" />
          <Skeleton className="h-9 w-44 max-w-full motion-reduce:animate-none" />
          <Skeleton className="h-9 w-60 max-w-full motion-reduce:animate-none" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-5 w-44 max-w-full motion-reduce:animate-none" />
          <Skeleton className="h-5 w-full max-w-3xl motion-reduce:animate-none" />
        </div>
        <Skeleton aria-hidden="true" className="rounded-lg motion-reduce:animate-none">
          <div className="invisible"><EmptySmsLogs /></div>
        </Skeleton>
      </CardContent>
    </Card>
  </div>
}
