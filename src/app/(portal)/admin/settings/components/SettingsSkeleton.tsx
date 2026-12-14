import { SettingsSkeletonLayout } from "@/app/(portal)/teacher/settings/components/SettingsSkeleton"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"

function FieldSkeleton({
  labelWidth = "w-28",
  descriptionWidth,
}: {
  labelWidth?: string
  /** Width of the helper line under the input, when the field has one. */
  descriptionWidth?: string
}) {
  return (
    <div className="space-y-2">
      <Skeleton className={`h-4 ${labelWidth}`} />
      <Skeleton className="h-9 w-full" />
      {descriptionWidth ? (
        <Skeleton className={`h-3 ${descriptionWidth}`} />
      ) : null}
    </div>
  )
}

/** Mirrors the admin information card: photo row, two-column grid, footer. */
function ProfileCardSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading admin profile">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-2 h-4 w-64" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <Skeleton className="size-16 shrink-0 rounded-full" />
          <div className="min-w-56 flex-1 space-y-1">
            <FieldSkeleton descriptionWidth="w-56" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldSkeleton />
          <FieldSkeleton descriptionWidth="w-16" />
          <div className="sm:col-span-2">
            <FieldSkeleton descriptionWidth="w-72" />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Skeleton className="h-9 w-36" />
      </CardFooter>
    </Card>
  )
}

export function SettingsSkeleton() {
  return (
    <SettingsSkeletonLayout sectionCount={2}>
      <ProfileCardSkeleton />
    </SettingsSkeletonLayout>
  )
}
