import { LoginForm1 } from "./components/login-form-1"
import ReflectiveCard from "./components/ReflectiveCard"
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
    <main className="grid min-h-svh [--sign-in-gradient:radial-gradient(125%_125%_at_50%_90%,var(--background)_42%,#6366f1_100%)] max-lg:bg-(image:--sign-in-gradient) lg:grid-cols-2">
      <div
        aria-hidden="true"
        className="m-4 hidden place-items-center rounded-2xl bg-(image:--sign-in-gradient) p-6 lg:grid"
      >
        <ReflectiveCard
          name="Jeremy Malana"
          role="Student"
          webcam={false}
          tint="#ffffff"
          metalness={0}
          roughness={0.5}
          blurStrength={20}
          shine={0.8}
          glare={0}
          grayscale={0}
          warp={2}
          warpScale={3}
        />
      </div>
      <div className="flex flex-col items-center justify-center p-6 md:p-10">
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
    </main>
  )
}
