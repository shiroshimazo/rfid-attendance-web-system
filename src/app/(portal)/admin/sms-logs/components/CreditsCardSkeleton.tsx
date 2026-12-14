import { Card, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

export function CreditsCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
        <div className="min-w-0 space-y-1">
          <Skeleton className="h-5 w-20 motion-reduce:animate-none" />
          <Skeleton className="h-8 w-24 motion-reduce:animate-none" />
          <Skeleton className="h-5 w-56 max-w-full motion-reduce:animate-none" />
        </div>
        <Skeleton className="h-8 w-24 motion-reduce:animate-none" />
      </CardContent>
    </Card>
  )
}
