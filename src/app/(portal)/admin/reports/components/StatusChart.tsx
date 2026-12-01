import { AttendanceDistributionChart } from "../../dashboard/components/AttendanceDistributionChart"
import type { StatusSlice } from "@/features/reports/Panel"

export function StatusChart({ distribution }: { distribution: StatusSlice[] }) {
  return <AttendanceDistributionChart distribution={distribution} report />
}
