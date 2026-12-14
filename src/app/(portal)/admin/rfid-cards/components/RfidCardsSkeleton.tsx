import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

/** Mirrors the directory layout so the page does not shift once data lands. */
export function RfidCardsSkeleton() {
  return (
    <>
      <div className="space-y-1" aria-hidden="true">
        <Skeleton className="h-8 w-32 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-full max-w-108 motion-reduce:animate-none" />
      </div>
      <Card aria-busy="true" aria-label="Loading RFID cards">
        <CardHeader>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))}
          </div>
          <div className="space-y-2 rounded-lg border p-3">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="h-11 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  )
}
