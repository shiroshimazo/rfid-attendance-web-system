import { Card, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

export default function CalendarLoading() {
  return <div role="status" aria-label="Loading calendar" className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
    <span className="sr-only">Loading calendar…</span>
    <div className="space-y-1" aria-hidden="true">
      <Skeleton className="h-8 w-28 motion-reduce:animate-none" />
      <Skeleton className="h-5 w-full max-w-96 motion-reduce:animate-none" />
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => <Card key={index}><CardContent className="space-y-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-8 w-16" /></CardContent></Card>)}
    </div>
    <Skeleton className="h-10 w-64" />
    <Card><CardContent><Skeleton className="h-96 w-full" /></CardContent></Card>
  </div>
}
