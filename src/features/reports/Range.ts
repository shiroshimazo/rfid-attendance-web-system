import { format, parseISO, subDays } from "date-fns"
import { calendarDateSchema } from "@/features/calendar/Schema"
import { schoolDateKey } from "@/lib/SchoolTime"

export interface ReportsRange {
  from: string
  to: string
}

export type ReportsSearchParams = Record<
  string,
  string | string[] | undefined
>

const defaultRangeDays = 7

export function toDateKey(value: Date) {
  return format(value, "yyyy-MM-dd")
}

function firstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""

  return value ?? ""
}

function readDateKey(value: string) {
  const candidate = value.trim()

  const parsed = calendarDateSchema.safeParse(candidate)
  return parsed.success ? parsed.data : null
}

export function parseReportsRange(
  params: ReportsSearchParams,
  now: Date = new Date()
): ReportsRange {
  const to = readDateKey(firstValue(params.to)) ?? schoolDateKey(now)
  const from =
    readDateKey(firstValue(params.from)) ??
    toDateKey(subDays(parseISO(to), defaultRangeDays - 1))

  return from > to ? { from: to, to: from } : { from, to }
}
