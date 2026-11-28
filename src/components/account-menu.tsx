"use client"

import type { ReactElement } from "react"
import { CircleUser, LogOut } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Logo } from "@/components/logo"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { createBrowserSupabaseClient } from "@/services/supabase/client"
import styles from "./nav-user.module.css"

export function AccountMenu({ user, profileUrl, trigger, side, onNavigate }: {
  user: { name: string; email: string }
  profileUrl: string
  trigger: ReactElement
  side: "top" | "bottom" | "right"
  onNavigate?: () => void
}) {
  const router = useRouter()

  async function handleSignOut() {
    try {
      const supabase = createBrowserSupabaseClient()
      await supabase.auth.signOut()
    } finally {
      router.replace("/sign-in")
      router.refresh()
    }
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className={`${styles.liquidMenu} w-60 max-w-[calc(100vw-1rem)] rounded-lg`} side={side} align="end" sideOffset={8}>
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg"><Logo size={28} /></div>
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              <span className="text-muted-foreground truncate text-xs">{user.email}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild className="min-h-11 cursor-pointer">
            <Link href={profileUrl} onNavigate={onNavigate}><CircleUser />Profile and settings</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11 cursor-pointer" onSelect={(event) => { event.preventDefault(); void handleSignOut() }}>
          <LogOut />Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
