import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import { ArchivesHeader } from "./ArchivesHeader"
import { EmptyArchives } from "./EmptyArchives"
import { archiveCategories, archiveDescription, archiveSearchPlaceholder } from "./Model"

export function PanelSkeleton() {
  const category = archiveCategories[0]
  return (
    <div role="status" aria-label="Loading archives">
      <div inert aria-hidden="true" className="flex flex-col gap-4 md:gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
        <div className="motion-safe:animate-pulse"><ArchivesHeader loading /></div>
        <Tabs value={category.key}>
          <div className="overflow-x-auto pb-1">
            <TabsList className="h-11 motion-safe:animate-pulse">
              {archiveCategories.map(({ key, label }) => (
                <TabsTrigger key={key} value={key} className="invisible min-h-10 px-3">
                  {label}<span className="text-xs tabular-nums">0</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value={category.key}>
            <Card>
              <CardHeader>
                <CardTitle><Skeleton className="w-fit text-transparent">Archived {category.label.toLowerCase()}</Skeleton></CardTitle>
                <CardDescription><Skeleton className="w-fit text-transparent">{archiveDescription}</Skeleton></CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="py-[7px]">
                  <Skeleton className="h-[30px] w-fit max-w-full overflow-hidden rounded-lg pl-[41px] pr-[13px] text-sm whitespace-nowrap text-transparent">
                    {archiveSearchPlaceholder}
                  </Skeleton>
                </div>
                <Skeleton className="w-fit text-sm tabular-nums text-transparent">0 records</Skeleton>
                <Skeleton className="rounded-lg">
                  <div className="invisible"><EmptyArchives label={category.label} /></div>
                </Skeleton>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
