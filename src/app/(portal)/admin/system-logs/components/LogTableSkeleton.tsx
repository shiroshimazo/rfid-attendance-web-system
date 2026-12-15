import { TableSkeleton } from "@/features/reports/PanelSkeleton"

export function LogTableSkeleton() {
  return (
    <div className="motion-reduce:[&_[data-slot=skeleton]]:animate-none">
      <TableSkeleton columns={["w-40", "w-48", "w-48", "w-56", "w-24", "w-16"]} multiline />
    </div>
  )
}
