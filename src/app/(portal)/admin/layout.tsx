import type { ReactNode } from "react"
import { UsbAttendanceProvider } from "@/components/UsbAttendanceReader"

import { requireRole } from "@/features/auth/Server"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole("admin")
  return <UsbAttendanceProvider>{children}</UsbAttendanceProvider>
}
