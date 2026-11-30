import { Skeleton } from "@/components/ui/Skeleton"

export default function Loading() {
  return <div role="status" aria-label="Loading SMS logs" className="flex flex-1 flex-col gap-4 p-4 md:p-6">
    <h1 className="text-2xl font-semibold tracking-tight">SMS logs</h1>
    <Skeleton className="h-32 w-full" />
    <Skeleton className="h-80 w-full" />
  </div>
}
