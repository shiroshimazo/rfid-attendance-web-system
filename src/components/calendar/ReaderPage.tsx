import { Suspense } from "react"
import { unstable_rethrow } from "next/navigation"
import { CalendarIcon } from "lucide-react"
import { requireRole } from "@/features/auth/Server"
import { DataErrorCard } from "@/components/DataErrorCard"
import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { getReaderCalendarPanel } from "@/features/calendar/Reader"
import type { CalendarSearchParams } from "@/features/calendar/AdminView"
import { ReaderCalendar } from "./ReaderCalendar"
import { CalendarAnnouncementsSkeleton, MonthCardSkeleton, StudentCalendarSkeleton } from "./StudentCalendarSkeleton"

export function ReaderCalendarLoading() {
  return (
    <div role="status" aria-label="Loading calendar">
      <span className="sr-only">Loading calendar…</span>
      <div aria-hidden="true" className="space-y-4 md:space-y-6">
        <div className="space-y-1">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-5 w-full max-w-md" />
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
            <Skeleton className="h-4 w-40" />
            <Skeleton className="my-1 h-3 w-full max-w-md" />
          </CardHeader>
          <CardContent className="grid gap-3 lg:grid-cols-2">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="space-y-2 rounded-lg border p-4">
                <Skeleton className="h-4 w-2/3 max-w-full" />
                <div className="flex gap-1">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ReaderCalendarHeading({ role }: { role: "teacher" | "student" }) {
  return (
    <header className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
      <p className="text-sm text-muted-foreground">{role === "student" ? "School events and announcements." : "School events and attendance announcements for your teaching campuses."}</p>
    </header>
  )
}

async function Content({ role, params }: { role: "teacher" | "student"; params: CalendarSearchParams }) {
  const heading = <ReaderCalendarHeading role={role} />
  let panel
  try { panel = await getReaderCalendarPanel(role, params) }
  catch (error) {
    unstable_rethrow(error)
    return <>{heading}<DataErrorCard title="Calendar could not be loaded" message="Try again. If the problem persists, contact your administrator." /></>
  }
  return <>{heading}<ReaderCalendar panel={panel} studentView={role === "student"} /></>
}

export async function ReaderCalendarPage({ role, searchParams }: { role: "teacher" | "student"; searchParams: Promise<CalendarSearchParams> }) {
  await requireRole(role)
  const params = await searchParams
  // No per-params key: remounting the boundary on date change would swap the
  // whole page for the skeleton; instead the mounted panel shows a spinner.
  return <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
    <Suspense fallback={role === "student" ? <StudentCalendarSkeleton /> : <ReaderCalendarLoading />}><Content role={role} params={params} /></Suspense>
  </div>
}
