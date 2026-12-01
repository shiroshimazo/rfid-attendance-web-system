/**
 * BSIT 2nd Year pilot academic scope (Late Attendance Ruling).
 * Single source of truth for every form, filter, and validation that must
 * stay inside the pilot: program locked to BSIT, year fixed to 2nd Year,
 * sections 21001-21010, three campuses, eight subjects.
 *
 * Picker options now come from `public.academic_sections` and
 * `public.courses`, managed in Admin → Academic Setup. These constants still
 * define what the pilot validations accept and seeded that catalog, so do not
 * use them as dropdown sources.
 */

export const pilotProgramCode = "BSIT" as const
export const pilotProgramName = "BS Information Technology" as const
export const pilotYearLevel = "2nd Year" as const

export type PilotSession = "morning" | "afternoon"

export interface PilotSection {
  code: string
  session: PilotSession
  /** Class start, Philippines Time, matches class_schedules.time_start. */
  timeStart: string
  timeEnd: string
}

const morningSections = ["21001", "21002", "21003", "21004", "21005"]
const afternoonSections = ["21006", "21007", "21008", "21009", "21010"]

export const pilotSections: readonly PilotSection[] = [
  ...morningSections.map((code) => ({
    code,
    session: "morning" as const,
    timeStart: "06:00",
    timeEnd: "12:30",
  })),
  ...afternoonSections.map((code) => ({
    code,
    session: "afternoon" as const,
    timeStart: "13:00",
    timeEnd: "19:30",
  })),
]

export const pilotSectionCodes: readonly string[] = pilotSections.map(
  (section) => section.code
)

/** Fixed classroom assignment for the pilot sections, shared across campuses. */
export function roomForSection(section: string): string | null {
  const code = section.trim()
  return pilotSectionCodes.includes(code) ? `ROOM ${Number(code) - 20800}` : null
}

export const pilotCampuses = [
  "Main Campus",
  "MV Campus",
  "Bulacan Campus",
] as const

export type PilotCampus = (typeof pilotCampuses)[number]

/** Canonical course codes of the eight pilot subjects. */
export const pilotCourseCodes = [
  "CCS2207",
  "CCS1204",
  "CCS1201",
  "CCS2105",
  "CCS2107",
  "ITE1",
  "SOSLIT",
  "PE3",
] as const

export function isPilotSection(value: string): boolean {
  return (pilotSectionCodes as readonly string[]).includes(value)
}

export function isPilotCampus(value: string): value is PilotCampus {
  return (pilotCampuses as readonly string[]).includes(value)
}
