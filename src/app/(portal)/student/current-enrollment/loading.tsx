import { EnrollmentSkeleton } from "./EnrollmentSkeleton"

export default function Loading() {
  return <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
    <h1 className="text-2xl font-semibold tracking-tight">Current Enrollment</h1>
    <EnrollmentSkeleton />
  </div>
}
