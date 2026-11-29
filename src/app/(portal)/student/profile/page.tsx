import { Suspense } from "react"
import type { Metadata } from "next"
import { unstable_rethrow } from "next/navigation"

import { DataErrorCard } from "@/components/DataErrorCard"
import { requireRole } from "@/features/auth/Server"
import { getStudentProfile } from "@/features/profiles/StudentProfile"

import { PasswordForm } from "./components/PasswordForm"
import { ProfileInfoCard } from "./components/ProfileInfoCard"
import { ProfileSkeleton } from "./components/ProfileSkeleton"
import { SessionCard } from "./components/SessionCard"

export const metadata: Metadata = {
  title: "Profile",
}

// The page reads the very account it belongs to, so nothing is cached.
export const dynamic = "force-dynamic"

async function ProfileContent() {
  const account = await requireRole("student")

  let profile

  try {
    profile = await getStudentProfile()
  } catch (error) {
    unstable_rethrow(error)
    return (
      <DataErrorCard
        title="Could not load profile"
        message="Try again."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 md:gap-6">
      <div className="lg:col-span-2">
        <ProfileInfoCard profile={profile} />
      </div>

      <div className="flex flex-col gap-4 md:gap-6">
        <PasswordForm />
        <SessionCard account={account} lastSignInAt={profile.lastSignInAt} />
      </div>
    </div>
  )
}

export default function StudentProfilePage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Profile
        </h1>
      </div>

      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </div>
  )
}
