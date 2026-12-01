"use client"

import { useRouter } from "next/navigation"
import { TablePagination } from "@/components/DataTable"
import { logPageUrl, type LogQuery } from "@/features/system-logs/Query"

export function LogPagination({ query, pageCount }: { query: LogQuery; pageCount: number }) {
  const router = useRouter()
  return <TablePagination page={query.page} pageCount={pageCount}
    onPageChange={page => router.push(logPageUrl(query, page), { scroll: false })} />
}
