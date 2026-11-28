import { Suspense, type CSSProperties, type ReactNode } from "react"
import { CalendarNotifications } from "@/components/calendar/notifications"
import { LiveRefresh } from "@/components/live-refresh"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { StudentBottomNav } from "@/components/student-bottom-nav"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { requireCurrentAccount } from "@/features/auth/server"

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const account = await requireCurrentAccount()

  return (
    <SidebarProvider
      defaultOpen
      style={
        {
          "--sidebar-width": "16rem",
          "--sidebar-width-icon": "3rem",
          "--header-height": "3.5rem",
        } as CSSProperties
      }
    >
      {account.role !== "student" && <AppSidebar
        side="left"
        variant="floating"
        collapsible="icon"
        role={account.role}
        user={{ name: account.name, email: account.email, avatar: "" }}
      />}
      <SidebarInset className="min-w-0">
        {account.role !== "admin" && <LiveRefresh channel={`calendar-notifications-${account.id}`} tables={["calendar_entries", "calendar_entry_reads", "attendance_day_marks"]} />}
        <SiteHeader showSidebarTrigger={account.role !== "student"} notifications={account.role !== "admin" ? <Suspense fallback={null}><CalendarNotifications account={account} /></Suspense> : null} />
        <div className={account.role === "student" ? "student-portal-content flex flex-1 flex-col pb-[calc(6rem+env(safe-area-inset-bottom))]" : "flex flex-1 flex-col"}>{children}</div>
      </SidebarInset>
      {account.role === "student" && <StudentBottomNav user={{ name: account.name, email: account.email }} />}
    </SidebarProvider>
  )
}
