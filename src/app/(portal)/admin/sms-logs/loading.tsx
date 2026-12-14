import { Card, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { CreditsCardSkeleton } from "./components/CreditsCardSkeleton"

const previewRows = 5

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
        <div className="divide-y overflow-hidden rounded-lg border">
          <Skeleton className="h-10 rounded-none motion-reduce:animate-none" />
          {Array.from({ length: previewRows }, (_, index) => (
            <div key={index} className="grid min-w-3xl grid-cols-7 items-center gap-4 p-2">
              <div className="space-y-1">
                <Skeleton className="h-4 motion-reduce:animate-none" />
                <Skeleton className="h-3 w-2/3 motion-reduce:animate-none" />
              </div>
              <Skeleton className="h-4 motion-reduce:animate-none" />
              <Skeleton className="h-4 motion-reduce:animate-none" />
              <Skeleton className="h-5 w-16 motion-reduce:animate-none" />
              <Skeleton className="h-4 motion-reduce:animate-none" />
              <Skeleton className="h-4 motion-reduce:animate-none" />
              <Skeleton className="size-11 motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
}
