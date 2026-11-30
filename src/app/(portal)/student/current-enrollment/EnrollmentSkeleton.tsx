import { Skeleton } from "@/components/ui/Skeleton"

export function EnrollmentSkeleton() {
  return <div role="status" aria-label="Loading enrollment" className="space-y-6">
    <Skeleton className="h-48 w-full" />
    <Skeleton className="h-80 w-full" />
  </div>
}
