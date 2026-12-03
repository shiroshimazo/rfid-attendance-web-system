"use client"

import { createContext, useContext, useTransition, type ReactNode, startTransition } from "react"
import { LoaderCircle } from "lucide-react"

const ReportLoadingContext = createContext({ pending: false, startTransition })

export function ReportLoadingProvider({ children }: { children: ReactNode }) {
  const [pending, startTransition] = useTransition()
  return <ReportLoadingContext.Provider value={{ pending, startTransition }}>
    {children}
  </ReportLoadingContext.Provider>
}

export function useReportTransition() {
  return useContext(ReportLoadingContext)
}

export function useReportLoading() {
  return useReportTransition().pending
}

function ReportSpinner() {
  return <span role="status" aria-label="Loading report data" className="flex min-h-5 items-center justify-center">
    <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin text-muted-foreground" />
  </span>
}

export function ReportLoadingRow({ columns, pending = false, children }: {
  columns: number; pending?: boolean; children: ReactNode
}) {
  const reportPending = useReportLoading()
  return pending || reportPending
    ? <tr><td colSpan={columns} className="p-4"><ReportSpinner /></td></tr>
    : children
}

export function ReportDataArea({ children }: { children: ReactNode }) {
  const pending = useReportLoading()
  if (!pending) return children
  return <div className="relative">
    <div className="invisible" inert>{children}</div>
    <div className="absolute inset-0 grid place-items-center"><ReportSpinner /></div>
  </div>
}
