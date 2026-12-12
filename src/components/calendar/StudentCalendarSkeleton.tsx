import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const skeletonWeekCount = 5

export function CalendarAnnouncementsSkeleton() {
  return (
    <div aria-hidden="true" className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10">
      <Skeleton className="size-5 motion-reduce:animate-none" />
      <Skeleton className="h-4 w-36 max-w-full motion-reduce:animate-none" />
      <Skeleton className="h-3 w-24 max-w-full motion-reduce:animate-none" />
    </div>
  )
}

function MonthGridSkeleton() {
  return (
    <div className="hidden space-y-4 sm:block">
      <div className="flex h-12 items-center justify-between px-4 text-muted-foreground">
        <ChevronLeft className="size-4" />
        <Skeleton className="h-3 w-28" />
        <ChevronRight className="size-4" />
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {weekdays.map(day => <span key={day} className="text-xs text-muted-foreground">{day}</span>)}
        {Array.from({ length: skeletonWeekCount * weekdays.length }, (_, day) => (
          <div key={day} className="aspect-square min-h-20">
            <div className="flex h-20 flex-col items-center justify-center gap-2">
              <Skeleton className="h-2.5 w-4" />
              <Skeleton className="h-2 w-10 max-w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function MonthCardSkeleton() {
  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <Skeleton className="h-4 w-32" />
        <Skeleton className="my-1 h-3 w-56 max-w-full" />
      </CardHeader>
      <CardContent className="space-y-4">
        <MonthGridSkeleton />
        <div className="space-y-3 sm:hidden">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="space-y-2 rounded-lg border p-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function StudentCalendarSkeleton() {
  return (
    <div role="status" aria-label="Loading calendar">
      <span className="sr-only">Loading calendar</span>
      <div aria-hidden="true" className="space-y-4 md:space-y-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
        <div className="space-y-1">
          <Skeleton className="my-1.5 h-5 w-24" />
          <Skeleton className="my-1 h-3 w-56 max-w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <div className="flex h-11 w-48 max-w-full items-center gap-2 rounded-md border border-input bg-background px-3 dark:bg-input/30">
            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <div className="grid min-w-0 gap-4 xl:grid-cols-2">
          <MonthCardSkeleton />
          <Card className="h-full min-w-0">
            <CardHeader>
              <Skeleton className="h-4 w-28" />
              <Skeleton className="my-1 h-3 w-32" />
            </CardHeader>
            <CardContent>
              <CalendarAnnouncementsSkeleton />
            </CardContent>
          </Card>
        </div>
        <Card className="min-w-0">
          <CardHeader>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="my-1 h-3 w-80 max-w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="my-1 h-3 w-56 max-w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
