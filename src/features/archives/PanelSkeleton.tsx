import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

/** Mirrors the archives layout so the page does not shift once data lands. */
export function PanelSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading archives" className="flex flex-col gap-4 md:gap-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <Skeleton className="h-11 w-full max-w-2xl rounded-lg" />
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-4 w-20" />
          <div className="space-y-2 rounded-lg border p-3">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="h-11 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
