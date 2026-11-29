"use client"

import * as React from "react"
import { PortalLink as Link } from "@/components/PortalLink"
import { Logo } from "@/components/Logo"

import { NavMain } from "@/components/NavMain"
import { StudentBottomNav } from "@/components/StudentBottomNav"
import { NavUser } from "@/components/NavUser"
import {
  navigationByRole,
  roleMeta,
} from "@/config/Navigation"
import type { UserRole } from "@/features/auth/Roles"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/Sidebar"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  role: UserRole
  user: {
    name: string
    email: string
    avatar: string
  }
}

export function AppSidebar({ role, user, ...props }: AppSidebarProps) {
  const meta = roleMeta[role]
  const { isMobile, setOpenMobile } = useSidebar()

  if (role === "student" && isMobile) return <StudentBottomNav user={user} />

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={meta.home} onNavigate={() => {
                if (isMobile) setOpenMobile(false)
              }}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Logo size={24} className="text-current" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">RFID Attendance</span>
                  <span className="truncate text-xs">{meta.label} Portal</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navigationByRole[role].map((group) => (
          <NavMain key={group.label} label={group.label} items={group.items} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          profileUrl={meta.profile}
          user={user}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
