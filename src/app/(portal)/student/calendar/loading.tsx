import { StudentCalendarSkeleton } from "@/components/calendar/StudentCalendarSkeleton"

export default function Loading() {
  return (
    <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <StudentCalendarSkeleton />
    </div>
  )
}
