import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { requireRole } from "@/features/auth/Server"
import { getTeacherProfile } from "@/features/profiles/TeacherProfile"

import { SessionCard } from "@/app/(portal)/admin/settings/components/SessionCard"
import { AssignmentsCard } from "./components/AssignmentsCard"
import { PasswordForm } from "./components/PasswordForm"
import { SettingsSections } from "./components/SettingsSections"
import { SettingsSkeleton } from "./components/SettingsSkeleton"
import { TeacherInfoCard } from "./components/TeacherInfoCard"

export const metadata: Metadata = {
  title: "Teacher Settings",
}

// The page reads the very account it belongs to, so nothing is cached.
export const dynamic = "force-dynamic"

async function SettingsContent() {
  const account = await requireRole("teacher")

  let profile

  try {
    profile = await getTeacherProfile()
  } catch (error) {
    return (
      <DataErrorCard
        title="Your settings could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while reading your account."
        }
      />
    )
  }

  return (
    <SettingsSections
      accountSection={<TeacherInfoCard profile={profile} />}
      securitySection={
        <div className="flex flex-col gap-4 md:gap-6">
          <PasswordForm />
          <SessionCard account={account} lastSignInAt={profile.lastSignInAt} />
        </div>
      }
      additionalSection={<AssignmentsCard profile={profile} />}
    />
  )
}

export default function TeacherSettingsPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          View your profile and teaching assignments, or change your password.
        </p>
      </div>

      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  )
}
