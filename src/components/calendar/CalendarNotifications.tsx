import type { CurrentAccount } from "@/features/auth/Server"
import { fetchCalendarBellEntries } from "@/services/calendar/Query"
import { NotificationBell } from "./NotificationBell"

export async function CalendarNotifications({ account }: { account: CurrentAccount }) {
  if (account.role === "admin" || account.status !== "active") return null
  let entries
  try { entries = await fetchCalendarBellEntries(account.id) }
  catch { return null }
  return <NotificationBell key={account.id} entries={entries} userId={account.id} role={account.role} />
}
