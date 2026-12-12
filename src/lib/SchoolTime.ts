const schoolDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/** Returns the school's calendar date independently of the host timezone. */
export function schoolDateKey(value: Date): string {
  return schoolDateFormatter.format(value)
}
