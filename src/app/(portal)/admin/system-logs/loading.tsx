import { Card, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { EmptySystemLogs } from "./components/EmptySystemLogs"

export default function Loading() {
  return (
    <div role="status" aria-label="Loading system logs" className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1" aria-hidden="true">
        <Skeleton className="h-8 w-36 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-full max-w-xl motion-reduce:animate-none" />
      </div>
      <Card aria-hidden="true" className="min-w-0 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Skeleton className="my-[7px] h-[30px] w-60 max-w-full" />
            <Skeleton className="my-[7px] h-[30px] w-40 max-w-full" />
            <Skeleton className="my-[7px] h-[30px] w-40 max-w-full" />
            <Skeleton className="my-[7px] h-[30px] w-72 max-w-full" />
          </div>
          <Skeleton className="rounded-lg">
            <div className="invisible"><EmptySystemLogs /></div>
          </Skeleton>
        </CardContent>
      </Card>
    </div>
  )
}
