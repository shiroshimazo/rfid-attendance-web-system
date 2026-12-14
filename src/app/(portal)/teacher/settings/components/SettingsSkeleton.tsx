import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

/** Mirrors the settings layout so the page does not shift once data lands. */
export function SettingsSkeletonLayout({ children, sectionCount }: { children: React.ReactNode; sectionCount: number }) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] md:gap-6">
      <Card
        aria-busy="true"
        aria-label="Loading settings sections"
        className="gap-0 py-0"
      >
        <div className="flex gap-2 overflow-x-auto p-2 pb-3 lg:flex-col lg:overflow-visible lg:pb-2">
          {Array.from({ length: sectionCount }, (_, index) => (
            <Skeleton
              key={index}
              className="h-14 w-44 shrink-0 lg:w-full"
            />
          ))}
        </div>
      </Card>

      <div className="min-w-0">
        <div className="mb-4 space-y-1 md:mb-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>

        {children}
      </div>
    </div>
  )
}

export function SettingsSkeleton() {
  return (
    <SettingsSkeletonLayout sectionCount={3}>
      <Card aria-busy="true" aria-label="Loading teacher information">
        <CardHeader>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </SettingsSkeletonLayout>
  )
}
