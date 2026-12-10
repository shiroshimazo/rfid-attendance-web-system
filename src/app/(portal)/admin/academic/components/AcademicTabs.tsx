"use client"

import { useId, useState, type ReactNode } from "react"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import type { AcademicTab } from "@/features/academic/Schema"
import { formatNumber } from "@/lib/Format"

const tabPillSpring = { type: "spring", stiffness: 500, damping: 30 } as const

function TabCount({ value }: { value: number }) {
  return (
    <span className="text-xs tabular-nums text-muted-foreground">
      {formatNumber(value)}
    </span>
  )
}

export function AcademicTabs({ defaultTab, programCount, subjectCount, sectionCount, children }: {
  defaultTab: AcademicTab
  programCount: number
  subjectCount: number
  sectionCount: number
  children: ReactNode
}) {
  const tabPillGroupId = useId()
  const reduceMotion = useReducedMotion()
  const [tab, setTab] = useState<AcademicTab>(defaultTab)
  const tabs: { value: AcademicTab; label: string; count: number }[] = [
    { value: "programs", label: "Programs", count: programCount },
    { value: "subjects", label: "Subjects", count: subjectCount },
    { value: "sections", label: "Sections", count: sectionCount },
  ]

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as AcademicTab)} className="gap-4">
      <div className="overflow-x-auto pb-1">
        <LayoutGroup id={tabPillGroupId}>
          <TabsList aria-label="Academic catalog" className="h-11">
            {tabs.map(({ value, label, count }) => (
              <TabsTrigger key={value} value={value} className="relative min-h-10 px-3 data-[state=active]:border-transparent data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-transparent">
                {tab === value && <motion.span aria-hidden="true" layoutId={reduceMotion ? undefined : "pill"} transition={tabPillSpring} className="pointer-events-none absolute inset-0 rounded-md border border-transparent bg-background shadow-sm dark:border-input dark:bg-input/30" />}
                <span className="relative z-10 flex items-center gap-1.5">{label} <TabCount value={count} /></span>
              </TabsTrigger>
            ))}
          </TabsList>
        </LayoutGroup>
      </div>
      {children}
    </Tabs>
  )
}
