"use client"

import { useRouter } from "next/navigation"
import { TablePagination } from "@/components/DataTable"
import { smsLogPageUrl, type SmsLogQuery } from "@/features/sms-logs/Query"

export function SmsLogPagination({ query, pageCount }: { query: SmsLogQuery; pageCount: number }) {
  const router = useRouter()
  return <TablePagination page={query.page} pageCount={pageCount}
    onPageChange={page => router.push(smsLogPageUrl(query, page), { scroll: false })} />
}
