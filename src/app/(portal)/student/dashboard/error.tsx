"use client"

import { Button } from "@/components/ui/button"

export default function StudentDashboardError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="space-y-4 p-4 md:p-6">
      <h1 className="text-3xl font-semibold">Student Dashboard</h1>
      <p>Could not load your dashboard. Try again.</p>
      <Button className="min-h-11" onClick={reset}>Try again</Button>
    </div>
  )
}
