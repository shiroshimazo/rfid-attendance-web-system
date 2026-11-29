"use client"

import { startTransition, useOptimistic } from "react"
import { Ellipsis } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import { AccountMenu } from "@/components/account-menu"
import { TabBar } from "@/components/tab-bar"
import { navigationByRole, roleMeta } from "@/config/navigation"

const tabs = navigationByRole.student.flatMap(group => group.items).map(item => ({
  id: item.url.slice(1),
  label: item.title,
  icon: item.icon!,
}))

export function StudentBottomNav({ user }: { user: { name: string; email: string } }) {
  const pathname = usePathname()
  const router = useRouter()
  const activeId = tabs.find(tab => pathname === `/${tab.id}` || pathname.startsWith(`/${tab.id}/`))?.id

  const [selectedId, setSelectedId] = useOptimistic(activeId)

  function navigate(id: string) {
    startTransition(() => {
      setSelectedId(id)
      router.push(`/${id}`)
    })
  }

  return (
    <div data-print="hide" className="pointer-events-none fixed inset-x-2 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex justify-center">
      <TabBar tabs={tabs} activeId={selectedId} onChange={navigate} aria-label="Student navigation" className="pointer-events-auto">
        <AccountMenu user={user} profileUrl={roleMeta.student.profile} side="top" trigger={
          <button type="button" data-tab-bar-control aria-label="Account menu" title="Account menu" className="tab-bar-tab flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground">
            <Ellipsis aria-hidden="true" className="size-5" />
          </button>
        } />
      </TabBar>
    </div>
  )
}
