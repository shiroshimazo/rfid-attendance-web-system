"use client"

import { EllipsisVertical } from "lucide-react"

import { AccountMenu } from "@/components/account-menu"
import { Logo } from "@/components/logo"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"

export function NavUser({ user, profileUrl }: {
  user: { name: string; email: string; avatar: string }
  profileUrl: string
}) {
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <AccountMenu
          user={user}
          profileUrl={profileUrl}
          side={isMobile ? "bottom" : "right"}
          onNavigate={() => { if (isMobile) setOpenMobile(false) }}
          trigger={
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer">
              <div className="flex size-8 items-center justify-center rounded-lg"><Logo size={28} /></div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="text-muted-foreground truncate text-xs">{user.email}</span>
              </div>
              <EllipsisVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          }
        />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
