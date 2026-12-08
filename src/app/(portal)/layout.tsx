import { Suspense, type CSSProperties, type ReactNode } from "react"
import { CalendarNotifications } from "@/components/calendar/CalendarNotifications"
import { LiveRefresh } from "@/components/LiveRefresh"

import { AppSidebar } from "@/components/AppSidebar"
import { SiteHeader } from "@/components/SiteHeader"

import { SidebarInset, SidebarProvider } from "@/components/ui/Sidebar"
import { FixedTableLayout } from "@/components/ui/Table"
import { requireCurrentAccount } from "@/features/auth/Server"

import { ReportQueryProvider } from "@/features/reports/ReportQueryProvider"

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const account = await requireCurrentAccount()

  const portal = (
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
      <AppSidebar
        side="left"
        variant="floating"
        collapsible="icon"
        role={account.role}
        user={{ name: account.name, email: account.email, avatar: "" }}
      />
      <SidebarInset className="min-w-0">
        {account.role !== "admin" && <LiveRefresh channel={`calendar-notifications-${account.id}`} tables={["calendar_entries", "calendar_entry_reads", "attendance_day_marks"]} />}
        <SiteHeader showMobileSidebarTrigger={account.role !== "student"} notifications={account.role !== "admin" ? <Suspense fallback={null}><CalendarNotifications account={account} /></Suspense> : null} />
        <div className={account.role === "student" ? "student-portal-content flex flex-1 flex-col pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0" : "flex flex-1 flex-col"}>{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
  return account.role === "admin"
    ? <ReportQueryProvider key={account.id}><FixedTableLayout>{portal}</FixedTableLayout></ReportQueryProvider>
    : portal
}
