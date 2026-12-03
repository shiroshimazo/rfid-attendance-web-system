"use client"

import { useContext } from "react"
import { QueryClientContext } from "@tanstack/react-query"
import { parseReportsRange } from "@/features/reports/Range"
import { subjectReportQuery } from "@/features/reports/SubjectReportQuery"
import { ChevronRight, ChevronDown } from "lucide-react"
import { PortalLink as Link } from "@/components/PortalLink"
import { usePathname } from "next/navigation"
import type { NavigationItem } from "@/config/Navigation"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/Collapsible"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/DropdownMenu"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/Sidebar"

// Shared by every role and both navigation levels.
const navigationHighlight = "relative rounded-xl transition-none focus-visible:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring hover:bg-sidebar-accent isolate overflow-visible data-[active=true]:bg-sidebar-accent"

function NavigationHighlight() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 rounded-xl bg-sidebar-accent"
    />
  )
}

function NavigationIcon({ icon: Icon, isActive }: { icon: NonNullable<NavigationItem["icon"]>; isActive: boolean }) {
  const DisplayIcon = isActive ? Icon.activeIcon ?? Icon : Icon
  return (
    <span className="relative flex size-4 shrink-0 items-center justify-center">
      <DisplayIcon className={`relative size-4${isActive ? " text-sidebar-accent-foreground" : ""}`} />
    </span>
  )
}

export function NavMain({
  label,
  items,
}: {
  label: string
  items: NavigationItem[]
}) {
  const queryClient = useContext(QueryClientContext)
  const prefetchSubjects = () => { void queryClient?.prefetchQuery(subjectReportQuery(parseReportsRange({}))) }
  const pathname = usePathname()
  const { isMobile, setOpenMobile, state } = useSidebar()
  const isCollapsed = state === "collapsed" && !isMobile

  const closeMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  const isActivePath = (url: string) =>
    pathname === url || pathname.startsWith(`${url}/`)

  // Check if any subitem is active to determine if parent should be open
  const shouldBeOpen = (item: NavigationItem) =>
    item.items?.some((subItem) => isActivePath(subItem.url)) || false

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => item.items?.length && isCollapsed ? (
          <SidebarMenuItem key={item.title}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton aria-label={item.title} isActive={shouldBeOpen(item)} className={`${navigationHighlight} h-10 cursor-pointer`}>
                  {shouldBeOpen(item) && <NavigationHighlight />}
                  {item.icon && <NavigationIcon icon={item.icon} isActive={shouldBeOpen(item)} />}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" sideOffset={8}>
                {item.items.map((subItem) => (
                  <DropdownMenuItem key={subItem.url} asChild className="min-h-11 cursor-pointer data-[active=true]:bg-accent" data-active={isActivePath(subItem.url)}>
                    <Link href={subItem.url} onNavigate={closeMobile} aria-current={pathname === subItem.url ? "page" : undefined}>
                      {subItem.title}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ) : (
          <Collapsible
            key={`${item.title}-${pathname}`}
            asChild
            defaultOpen={shouldBeOpen(item)}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              {item.items?.length ? (
                <>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title} isActive={shouldBeOpen(item)} className={`${navigationHighlight} h-10 cursor-pointer group-data-[state=open]/collapsible:bg-sidebar-accent`}>
                      {shouldBeOpen(item) && <NavigationHighlight />}
                      {item.icon && <NavigationIcon icon={item.icon} isActive={shouldBeOpen(item)} />}
                      <span>{item.title}</span>
                      <ChevronDown aria-hidden="true" className="ml-auto transition-transform duration-150 group-data-[state=open]/collapsible:rotate-180 motion-reduce:transition-none" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub className="mr-0 gap-1 border-l-0 py-1 pl-3">
                      {item.items?.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title} className="before:absolute before:-left-3 before:top-0 before:h-1/2 before:w-3 before:rounded-bl-lg before:border-b before:border-l before:border-sidebar-border after:absolute after:-left-3 after:top-1/2 after:-bottom-1 after:border-l after:border-sidebar-border last:after:hidden">
                          <SidebarMenuSubButton asChild className={`${navigationHighlight} h-auto min-h-10 cursor-pointer py-2 pl-3 text-muted-foreground data-[active=true]:font-medium`} isActive={isActivePath(subItem.url)}>
                            <Link href={subItem.url} onNavigate={closeMobile} aria-current={pathname === subItem.url ? "page" : undefined}>
                              {isActivePath(subItem.url) && <NavigationHighlight />}
                              <span className="min-w-0 flex-1 whitespace-normal leading-snug">{subItem.title}</span>
                              {isActivePath(subItem.url) && <ChevronRight aria-hidden="true" />}
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </>
              ) : (
                <SidebarMenuButton asChild tooltip={item.title} className={`${navigationHighlight} h-10 cursor-pointer`} isActive={isActivePath(item.url)}>
                  <Link href={item.url} onMouseEnter={item.url === "/admin/reports" ? prefetchSubjects : undefined} onFocus={item.url === "/admin/reports" ? prefetchSubjects : undefined} onNavigate={closeMobile} aria-current={pathname === item.url ? "page" : undefined}>
                    {isActivePath(item.url) && <NavigationHighlight />}
                    {item.icon && <NavigationIcon icon={item.icon} isActive={isActivePath(item.url)} />}
                    <span className="min-w-0 flex-1 truncate">{item.title}</span>
                    {isActivePath(item.url) && <ChevronRight aria-hidden="true" className="ml-auto group-data-[collapsible=icon]:hidden" />}
                  </Link>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
