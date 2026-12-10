"use client"

import { TableSearch } from "@/components/TableFilters"
import { useId, useState, useTransition } from "react"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"
import { useRouter } from "next/navigation"
import { Archive, Loader2, RotateCcw } from "lucide-react"
import { gooeyToast } from "@/components/ui/GoeyToaster"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/AlertDialog"
import { TablePagination } from "@/components/DataTable"
import { DataErrorCard } from "@/components/DataErrorCard"
import { archiveCategories, type ArchiveCategory, type ArchiveDirectory, type ArchiveRecord } from "./Model"
import { restoreArchiveAction } from "./Actions"
import { setCatalogStatusAction } from "@/features/academic/Actions"
import { formatTimestamp } from "@/lib/Format"
import { matchesAnySearchTag } from "@/lib/SearchTags"

const tabPillSpring = { type: "spring", stiffness: 500, damping: 30 } as const

const catalogKinds: Partial<Record<ArchiveCategory, "program" | "course" | "section">> = {
  programs: "program",
  courses: "course",
  academic_sections: "section",
}

const restoreDetails: Record<ArchiveCategory, string> = {
  students: "Restores sign-in access. Assign an RFID card and review subject enrollment before taking attendance.",
  teachers: "Restores sign-in access and saved assignments. Review subject schedules before taking attendance.",
  programs: "Restores this program for assignment to students and teachers. Review its subjects and sections afterward.",
  courses: "Restores this subject for assignment. Its program must be active; review teaching assignments afterward.",
  academic_sections: "Restores this section for assignment. Its program must be active; review enrollments afterward.",
  subject_schedules: "Restores this session and saved enrollment. The teacher and assignment must be active, with no time conflict. Review enrollment afterward.",
  class_schedules: "Restores this day’s start time and grace period for future late RFID checks.",
}

export function ArchivesPanel({ directory }: { directory: ArchiveDirectory }) {
  const router = useRouter()
  const tabPillGroupId = useId()
  const reduceMotion = useReducedMotion()
  const [category, setCategory] = useState<ArchiveCategory>("students")
  const [search, setSearch] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ArchiveRecord | null>(null)
  const [restoreOpen, setRestoreOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const [restoreError, setRestoreError] = useState("")
  const recordsFor = (key: ArchiveCategory) => directory[key].records
  const rows = recordsFor(category).filter(row => matchesAnySearchTag(`${row.name} ${row.details} ${row.reason ?? ""}`, search))
  const pageCount = Math.max(1, Math.ceil(rows.length / 10))
  const currentPage = Math.min(page, pageCount)

  function restore(event: React.MouseEvent) {
    event.preventDefault()
    if (!selected || pending) return
    const record = selected
    setRestoreError("")
    startTransition(async () => {
      try {
        const catalogKind = catalogKinds[record.category]
        const result = catalogKind
          ? await setCatalogStatusAction({ kind: catalogKind, id: record.id, status: "active" })
          : await restoreArchiveAction({ category: record.category, id: record.id })
        if (!result.ok) { setRestoreError(result.message); return }
        gooeyToast.success(result.message)
        setRestoreOpen(false)
        router.refresh()
      } catch {
        setRestoreError("Could not restore this record. Refresh and try again.")
      }
    })
  }

  return <>
    <Tabs value={category} onValueChange={value => { setCategory(value as ArchiveCategory); setSearch([]); setPage(1) }}>
      <div className="overflow-x-auto pb-1">
        <LayoutGroup id={tabPillGroupId}>
          <TabsList className="h-11" aria-label="Archive categories">
            {archiveCategories.map(({ key, label }) => <TabsTrigger key={key} value={key} className="relative min-h-10 px-3 data-[state=active]:border-transparent data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-transparent">
              {category === key && <motion.span aria-hidden="true" layoutId={reduceMotion ? undefined : "pill"} transition={tabPillSpring} className="pointer-events-none absolute inset-0 rounded-md border border-transparent bg-background shadow-sm dark:border-input dark:bg-input/30" />}
              <span className="relative z-10 flex items-center gap-1.5">{label}{!directory[key].error && <span className="text-xs tabular-nums text-muted-foreground">{recordsFor(key).length}</span>}</span>
            </TabsTrigger>)}
          </TabsList>
        </LayoutGroup>
      </div>
      {archiveCategories.map(({ key, label }) => <TabsContent key={key} value={key}>
        {directory[key].error ? <DataErrorCard title={`${label} archives could not be loaded`} message={directory[key].error!} /> : <Card>
          <CardHeader>
            <CardTitle>Archived {label.toLowerCase()}</CardTitle>
            <CardDescription>Archive dates and reasons appear when available.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <TableSearch
              label={`Search archived ${label.toLowerCase()}`}
              value={search}
              onValueChange={value => { setSearch(value); setPage(1) }}
              placeholder="Name, ID, section, or reason"
            />
            <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">{rows.length} {rows.length === 1 ? "record" : "records"}</p>
            {rows.length ? <>
              <div className="overflow-x-auto rounded-lg border">
                <Table aria-label={`Archived ${label.toLowerCase()}`} className="[&_[data-slot=table-cell-content]]:max-h-none [&_[data-slot=table-cell-content]]:overflow-visible">
                  <TableHeader><TableRow><TableHead>Record</TableHead><TableHead>Archived on</TableHead><TableHead>Reason</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>{rows.slice((currentPage - 1) * 10, currentPage * 10).map(row => <TableRow key={row.id}>
                    <TableCell className="min-w-60 whitespace-normal"><p className="font-medium">{row.name}</p><p className="mt-1 text-xs text-muted-foreground">{row.details}</p></TableCell>
                    <TableCell className="text-sm">{row.archivedAt ? formatTimestamp(row.archivedAt) : "Not recorded"}</TableCell>
                    <TableCell className="max-w-64 whitespace-normal text-sm text-muted-foreground">{row.reason || "Not recorded"}</TableCell>
                    <TableCell className="text-right"><Button variant="outline" className="min-h-10" aria-label={`Restore ${row.name}`} onClick={() => { setSelected(row); setRestoreError(""); setRestoreOpen(true) }}><RotateCcw aria-hidden />Restore</Button></TableCell>
                  </TableRow>)}</TableBody>
                </Table>
              </div>
              <TablePagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
            </> : <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-12 text-center">
              <Archive aria-hidden className="size-8 text-muted-foreground" />
              <h2 className="font-medium">{search.length ? "No matching records" : `No archived ${label.toLowerCase()}`}</h2>
              <p className="text-sm text-muted-foreground">{search.length ? "Try another name, ID or section." : "Archived records appear here."}</p>
            </div>}
          </CardContent>
        </Card>}
      </TabsContent>)}
    </Tabs>
    <AlertDialog open={restoreOpen} onOpenChange={open => { if (!pending && !open) setRestoreOpen(false) }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Restore {selected?.name}?</AlertDialogTitle>
          <AlertDialogDescription>{selected ? restoreDetails[selected.category] : ""} Attendance history is preserved.</AlertDialogDescription>
        </AlertDialogHeader>
        {restoreError && <p role="alert" className="text-sm text-destructive">{restoreError}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={restore} disabled={pending}>{pending && <Loader2 aria-hidden className="animate-spin" />}{pending ? "Restoring…" : "Restore record"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>
}
