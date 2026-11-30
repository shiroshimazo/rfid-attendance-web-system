import { Skeleton } from "@/components/ui/Skeleton"
import { DashboardSkeleton } from "./components/DashboardSkeleton"

export default function AdminDashboardLoading() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1" aria-hidden="true">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-5 w-44" />
      </div>
      <DashboardSkeleton />
    </div>
  )
}
