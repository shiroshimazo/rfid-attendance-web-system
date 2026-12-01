import { requireRole } from "@/features/auth/Server"
import { calendarDateSchema, calendarEmailStatuses, calendarEmailTypes } from "@/features/calendar/Schema"
import { fetchCalendarDeliveryLog, type CalendarDeliveryFilters } from "@/services/calendar/Query"
import type { CalendarSearchParams } from "@/features/calendar/AdminView"
import { searchTagsFromParams } from "@/lib/SearchTags"

const pageSize = 10

export async function getCalendarDeliveryPanel(params: CalendarSearchParams) {
  await requireRole("admin")
  const value = (key: string) => typeof params[key] === "string" ? params[key] as string : ""
  const integer = (key: string) => /^\d+$/.test(value(key)) && Number.isSafeInteger(Number(value(key))) && Number(value(key)) > 0 ? Number(value(key)) : undefined
  const filters: CalendarDeliveryFilters = {
    search: searchTagsFromParams(params.search ?? params.entry),
    type: calendarEmailTypes.find(type => type === value("type")),
    status: calendarEmailStatuses.find(status => status === value("status")),
    from: calendarDateSchema.safeParse(value("from")).data,
    to: calendarDateSchema.safeParse(value("to")).data,
  }
  if (filters.from && filters.to && filters.from > filters.to) [filters.from, filters.to] = [filters.to, filters.from]
  const requestedPage = integer("page") ?? 1
  const initial = await fetchCalendarDeliveryLog(requestedPage, pageSize, filters)
  const pageCount = Math.max(1, Math.ceil(initial.total / pageSize))
  const page = Math.min(requestedPage, pageCount)
  const result = page === requestedPage ? initial : await fetchCalendarDeliveryLog(page, pageSize, filters)
  return { ...result, filters, page, pageCount }
}
export type CalendarDeliveryPanel = Awaited<ReturnType<typeof getCalendarDeliveryPanel>>
