import { Skeleton } from "@/components/ui/Skeleton"

export default function Loading() {
  return (
    <div role="status" aria-label="Loading system logs" className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1" aria-hidden="true">
        <Skeleton className="h-8 w-36 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-full max-w-xl motion-reduce:animate-none" />
      </div>
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  )
}
