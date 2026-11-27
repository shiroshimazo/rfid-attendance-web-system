import { LoginForm1 } from "./components/login-form-1"
import { Logo } from "@/components/logo"
import { dashboardPathByRole } from "@/features/auth/roles"
import { getCurrentAccount } from "@/features/auth/server"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function Page() {
  const account = await getCurrentAccount()

  if (account?.status === "active") {
    redirect(dashboardPathByRole[account.role])
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-[radial-gradient(125%_125%_at_50%_90%,var(--background)_40%,#6366f1_100%)] p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex items-center gap-2 self-center font-medium">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-md">
            <Logo size={24} />
          </div>
          RFID Attendance System
        </Link>
        <LoginForm1 />
      </div>
    </div>
  )
}
