"use client"

import { DataErrorCard } from "@/components/DataErrorCard"

export default function AdminAttendanceError({ error }: { error: Error }) {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <DataErrorCard
        title="Attendance records could not be loaded"
        message={
          error.message ||
          "Refresh and try again. If this continues, contact your administrator."
        }
      />
    </div>
  )
}
