"use client"

import { useId, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode } from "react"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { Plus } from "lucide-react"

import { cn } from "@/lib/Utils"

export type TabBarTab = {
  id: string
  label: string
  icon: ComponentType<{ className?: string }>
  href?: string
  badge?: number
}

type TabBarProps = {
  tabs: TabBarTab[]
  activeId?: string
  onChange?: (id: string) => void
  children?: ReactNode
  className?: string
  "aria-label"?: string
} & (
  | { variant?: "pill" | "labels"; onAction?: never; actionLabel?: never }
  | { variant: "action"; onAction: () => void; actionLabel: string }
)

const spring = { type: "spring", stiffness: 500, damping: 30 } as const

export function TabBar({
  tabs, activeId, onChange, variant = "pill", children, className,
  onAction, actionLabel, "aria-label": label = "Primary navigation",
}: TabBarProps) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const nav = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState(tabs[0]?.id)
  const [actionCount, setActionCount] = useState(0)
  const current = activeId ?? selected

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    const controls = Array.from(nav.current?.querySelectorAll<HTMLElement>("[data-tab-bar-control]") ?? [])
    const index = controls.indexOf(event.target as HTMLElement)
    if (index < 0) return
    event.preventDefault()
    const next = event.key === "Home" ? 0 : event.key === "End" ? controls.length - 1
      : (index + (event.key === "ArrowRight" ? 1 : -1) + controls.length) % controls.length
    controls[next]?.focus()
  }

  return (
    <LayoutGroup id={id}>
      <motion.nav
        ref={nav}
        aria-label={label}
        data-variant={variant}
        layout={reduceMotion ? false : "size"}
        onKeyDown={handleKeyDown}
        initial={reduceMotion ? false : { opacity: 0, y: 16, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
        className={cn("tab-bar flex w-fit max-w-full items-center gap-0.5 rounded-full border bg-background p-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.12)]", className)}
      >
        {tabs.map((tab, index) => (
          <motion.div
            key={tab.id}
            layout={reduceMotion ? false : "position"}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: reduceMotion ? 0 : index * 0.03 }}
            className="flex min-w-0 items-center gap-0.5"
          >
            {variant === "action" && index === Math.floor(tabs.length / 2) && (
              <motion.button
                type="button"
                data-tab-bar-control
                aria-label={actionLabel}
                className="tab-bar-action relative -mt-5 mx-1 flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-background bg-foreground text-background outline-offset-2 focus-visible:outline-2 focus-visible:outline-foreground"
                whileHover={reduceMotion ? undefined : { y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.92 }}
                transition={spring}
                onClick={() => { setActionCount(count => count + 1); onAction?.() }}
              >
                <motion.span animate={{ rotate: actionCount * 90 }} transition={reduceMotion ? { duration: 0 } : spring}>
                  <Plus aria-hidden="true" className="size-6" />
                </motion.span>
                {!reduceMotion && actionCount > 0 && <motion.span key={actionCount} aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border border-foreground" initial={{ scale: 0.95, opacity: 0.4 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 0.3 }} />}
              </motion.button>
            )}
            <TabItem tab={tab} active={current === tab.id} variant={variant} onSelect={() => { setSelected(tab.id); onChange?.(tab.id) }} />
          </motion.div>
        ))}
        {children}
      </motion.nav>
    </LayoutGroup>
  )
}

const MotionLink = motion.create(Link)

function TabItem({ tab, active, variant, onSelect }: {
  tab: TabBarTab
  active: boolean
  variant: "pill" | "labels" | "action"
  onSelect: () => void
}) {
  const reduceMotion = useReducedMotion()
  const [presses, setPresses] = useState(0)
  const Icon = tab.icon
  const controlProps = {
    "data-tab-bar-control": true,
    "aria-label": tab.badge && tab.badge > 0 ? `${tab.label}, ${tab.badge} unread` : tab.label,
    "aria-current": active ? "page" as const : undefined,
    title: tab.label,
    layout: reduceMotion ? false as const : "position" as const,
    whileTap: reduceMotion ? undefined : { scale: 0.94 },
    transition: spring,
    onClick: () => { setPresses(count => count + 1); onSelect() },
    className: cn(
      "tab-bar-tab relative flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-foreground",
      active && "text-foreground",
      variant === "pill" && "px-2.5",
      variant === "labels" && "w-13 min-[480px]:w-20 flex-col gap-1 rounded-3xl pb-2 pt-1",
    ),
  }

  const content = (
    <>
      {active && variant === "pill" && <motion.span aria-hidden="true" layoutId={reduceMotion ? undefined : "pill"} transition={spring} className="absolute inset-0 rounded-full bg-muted" />}
      <span className={cn("relative flex size-6 shrink-0 items-center justify-center", variant === "labels" && "size-10")}>
        {active && variant === "labels" && <motion.span aria-hidden="true" layoutId={reduceMotion ? undefined : "disc"} transition={spring} className="absolute inset-0 rounded-full bg-muted" />}
        {!reduceMotion && presses > 0 && <motion.span key={`ripple-${presses}`} aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full bg-foreground/10" initial={{ scale: 0.95, opacity: 0.5 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 0.3 }} />}
        <motion.span
          key={presses}
          aria-hidden="true"
          className={cn("relative block", presses > 0 && "tab-bar-icon-play")}
          initial={false}
          animate={reduceMotion ? { y: 0, rotate: 0, scale: 1 } : presses === 0 ? { y: active && variant === "labels" ? -2 : 0, rotate: 0, scale: 1 } : { y: [0, -3, active && variant === "labels" ? -2 : 0], rotate: [0, -10, 8, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: reduceMotion ? 0 : 0.28 }}
        >
          <Icon className="size-5" />
        </motion.span>
        <AnimatePresence initial={false}>
          {!!tab.badge && tab.badge > 0 && <motion.span key={tab.badge} initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={reduceMotion ? { duration: 0 } : spring} className="absolute -right-2 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-4 text-white"><span className="sr-only">{tab.badge} unread</span><span aria-hidden="true">{tab.badge > 99 ? "99+" : tab.badge}</span></motion.span>}
        </AnimatePresence>
      </span>
      {variant === "pill" && <AnimatePresence initial={false} mode="popLayout">
        {active && <motion.span key="label" initial={reduceMotion ? false : { opacity: 0, x: -6, filter: "blur(4px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -4, filter: "blur(4px)" }} transition={{ duration: reduceMotion ? 0 : 0.15 }} className="tab-bar-pill-label relative ml-2 whitespace-nowrap text-sm font-medium">{tab.label}</motion.span>}
      </AnimatePresence>}
      {variant === "labels" && <>
        <span className="relative max-w-full px-0.5 text-center text-xs font-medium wrap-break-word">{tab.label}</span>
        {active && <motion.span aria-hidden="true" layoutId={reduceMotion ? undefined : "dot"} transition={spring} className="absolute bottom-0 size-1 rounded-full bg-foreground" />}
      </>}
    </>
  )
  return tab.href
    ? <MotionLink {...controlProps} href={tab.href} prefetch>{content}</MotionLink>
    : <motion.button {...controlProps} type="button">{content}</motion.button>
}
