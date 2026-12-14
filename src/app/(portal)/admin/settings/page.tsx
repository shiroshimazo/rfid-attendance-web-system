import { Suspense } from "react"
import type { Metadata } from "next"

import { DataErrorCard } from "@/components/DataErrorCard"
import { requireRole } from "@/features/auth/Server"
import { getAdminProfile } from "@/features/profiles/AdminProfile"

import { SettingsSections } from "@/app/(portal)/teacher/settings/components/SettingsSections"
import { PasswordForm } from "./components/PasswordForm"
import { ProfileForm } from "./components/ProfileForm"
import { SessionCard } from "./components/SessionCard"
import { SettingsSkeleton } from "./components/SettingsSkeleton"

export const metadata: Metadata = {
  title: "Settings",
}

// The page edits the very account it reads, so nothing is cached.
export const dynamic = "force-dynamic"

async function SettingsContent() {
  const account = await requireRole("admin")

  let profile

  try {
    profile = await getAdminProfile()
  } catch (error) {
    return (
      <DataErrorCard
        title="Your profile could not be loaded"
        message={
          error instanceof Error
            ? error.message
            : "Could not load your account. Try again."
        }
      />
    )
  }

  return (
    <SettingsSections
      accountSection={
        <ProfileForm
          profile={{
            fullName: profile.fullName,
            email: account.email,
            phoneNumber: profile.phoneNumber,
            avatarUrl: profile.avatarUrl,
          }}
          pendingEmail={profile.pendingEmail}
        />
      }
      securitySection={
        <div className="flex flex-col gap-4 md:gap-6">
          <PasswordForm />
          <SessionCard account={account} lastSignInAt={profile.lastSignInAt} />
        </div>
      }
    />
  )
}

export default function AdminSettingsPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Update your profile, change your password, and review your session.
        </p>
      </div>

      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  )
}
