import { PanelSkeleton } from "@/features/archives/PanelSkeleton"

export default function AdminArchivesLoading() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <PanelSkeleton />
    </div>
  )
}
