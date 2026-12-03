import { ReportsPanelSkeleton } from "./components/ReportsPanelSkeleton"
import { ReportsHeaderSkeleton } from "@/features/reports/PanelSkeleton"

export default function AdminReportsLoading() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <ReportsHeaderSkeleton compact />
      <ReportsPanelSkeleton />
    </div>
  )
}
