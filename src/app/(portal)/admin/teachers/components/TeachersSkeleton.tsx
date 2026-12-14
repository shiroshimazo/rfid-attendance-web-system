import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

/** Mirrors the directory layout so the page does not shift once data lands. */
export function TeachersSkeleton() {
  return (
    <>
      <div className="space-y-1" aria-hidden="true">
        <Skeleton className="h-8 w-28 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-full max-w-84 motion-reduce:animate-none" />
      </div>
      <section
        aria-busy="true"
        aria-label="Loading teacher summary"
        className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3 @7xl/main:grid-cols-6"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} className="gap-4">
            <CardHeader>
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-8 w-16" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full" />
            </CardContent>
          </Card>
        ))}
      </section>
      <Card aria-busy="true" aria-label="Loading teachers">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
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
