import { Skeleton } from "@/components/ui/Skeleton";

import { PanelSkeleton } from "./components/PanelSkeleton";

/* Route-level loading replaces the whole page, so mirror the page heading
   block too; in-page Suspense keeps the real heading above the card. */
export default function Loading() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div aria-hidden="true" className="space-y-1">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </div>
      <PanelSkeleton />
    </div>
  );
}
