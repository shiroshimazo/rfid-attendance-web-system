import { CalendarDays, ClipboardCheck, GraduationCap, Home, UserRound } from "lucide-react"
import { createElement, type ComponentType } from "react"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  Analytics01Icon,
  ArchiveIcon,
  Note01Icon,
  MessageSquareTextIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  Home04Icon,
  Mortarboard01Icon,
  ScanIcon,
  Settings02Icon,
  TeachingIcon,
  UsersIcon,
} from "@hugeicons/core-free-icons"

import type { UserRole } from "@/features/auth/Roles"

function makeIcon(icon: typeof Home04Icon) {
  const fillShapes = icon
    .filter(([tag, attributes]) =>
      tag === "circle" || tag === "rect" || tag === "ellipse" ||
      (tag === "path" && typeof attributes.d === "string" && /[zZ]\s*$/.test(attributes.d))
    )
    .map(([tag, attributes]) =>
      [tag, { ...attributes, key: `${attributes.key}-fill`, fill: "currentColor", stroke: "none", opacity: 0.2 }] as const
    )
  const duotoneIcon: IconSvgElement = [
    ...fillShapes,
    ...icon.map(([tag, attributes], index) =>
      [tag, { ...attributes, ...(index === 0 ? { opacity: 0.55 } : {}) }] as const
    ),
  ]

  function NavIcon({ className }: { className?: string }) {
    return createElement(HugeiconsIcon, { icon, className, "aria-hidden": true })
  }

  NavIcon.activeIcon = function ActiveNavIcon({ className }: { className?: string }) {
    return createElement(HugeiconsIcon, { icon: duotoneIcon, className, "aria-hidden": true })
  }

  return NavIcon
}

const SystemLogsIcon = makeIcon(Note01Icon)
const ArchivesIcon = makeIcon(ArchiveIcon)
const DashboardIcon = makeIcon(Home04Icon)
const TeachersIcon = makeIcon(TeachingIcon)
const StudentsIcon = makeIcon(UsersIcon)
const RfidIcon = makeIcon(ScanIcon)
const AttendanceIcon = makeIcon(CalendarCheckIcon)
const SchedulesIcon = makeIcon(CalendarClockIcon)
const AcademicIcon = makeIcon(Mortarboard01Icon)
const ReportsIcon = makeIcon(Analytics01Icon)
const SettingsIcon = makeIcon(Settings02Icon)
const SmsLogsIcon = makeIcon(MessageSquareTextIcon)

export interface NavigationItem {
  title: string
  url: string
  icon?: ComponentType<{ className?: string }> & { activeIcon?: ComponentType<{ className?: string }> }
  items?: Array<{ title: string; url: string }>
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

export const roleMeta: Record<
  UserRole,
  { label: string; home: string; profile: string }
> = {
  admin: {
    label: "Administrator",
    home: "/admin/dashboard",
    profile: "/admin/settings",
  },
  teacher: {
    label: "Teacher",
    home: "/teacher/dashboard",
    profile: "/teacher/settings",
  },
  student: {
    label: "Student",
    home: "/student/dashboard",
    profile: "/student/profile",
  },
}

export const navigationByRole: Record<UserRole, NavigationGroup[]> = {
  admin: [
    {
      label: "Workspace",
      items: [
        { title: "Dashboard", url: "/admin/dashboard", icon: DashboardIcon },
        { title: "Live monitoring", url: "/admin/live-monitoring", icon: RfidIcon },
        { title: "Attendance", url: "/admin/attendance", icon: AttendanceIcon },
        {
          title: "Schedules", url: "/admin/schedules", icon: SchedulesIcon,
          items: [
            { title: "Subject schedules", url: "/admin/schedules/subject-schedules" },
            { title: "Student subject enrollment", url: "/admin/schedules/student-subject-enrollment" },
            { title: "Class schedules", url: "/admin/schedules/class-schedules" },
            { title: "Calendar", url: "/admin/schedules/calendar" },
          ],
        },
        { title: "Reports", url: "/admin/reports", icon: ReportsIcon },
      ],
    },
    {
      label: "Users",
      items: [
        { title: "Teachers", url: "/admin/teachers", icon: TeachersIcon },
        { title: "Students", url: "/admin/students", icon: StudentsIcon },
        { title: "RFID cards", url: "/admin/rfid-cards", icon: RfidIcon },
        { title: "Academic setup", url: "/admin/academic", icon: AcademicIcon },
      ],
    },
    {
      label: "System",
      items: [
        { title: "Archives", url: "/admin/archives", icon: ArchivesIcon },
        { title: "System logs", url: "/admin/system-logs", icon: SystemLogsIcon },
        { title: "SMS logs", url: "/admin/sms-logs", icon: SmsLogsIcon },
        { title: "Settings", url: "/admin/settings", icon: SettingsIcon },
      ],
    },
  ],
  teacher: [
    {
      label: "Workspace",
      items: [
        { title: "Dashboard", url: "/teacher/dashboard", icon: DashboardIcon },
        { title: "My Schedule", url: "/teacher/my-schedule", icon: SchedulesIcon },
        { title: "Calendar", url: "/teacher/calendar", icon: SchedulesIcon },
        {
          title: "Attendance", url: "/teacher/attendance", icon: AttendanceIcon,
          items: [
            { title: "Attendance", url: "/teacher/attendance/daily" },
            { title: "Subject Attendance", url: "/teacher/attendance/subjects" },
            { title: "Confirm Attendance by Subject", url: "/teacher/attendance/confirm" },
          ],
        },
        { title: "Reports", url: "/teacher/reports", icon: ReportsIcon },
      ],
    },
    {
      label: "Users",
      items: [
        { title: "Students", url: "/teacher/students", icon: StudentsIcon },
      ],
    },
    {
      label: "Account",
      items: [
        { title: "Settings", url: "/teacher/settings", icon: SettingsIcon },
      ],
    },
  ],
  student: [
    {
      label: "Workspace",
      items: [
        { title: "Home", url: "/student/dashboard", icon: Home },
        { title: "Current Enrollment", url: "/student/current-enrollment", icon: GraduationCap },
        { title: "Attendance", url: "/student/my-attendance", icon: ClipboardCheck },
        { title: "Calendar", url: "/student/calendar", icon: CalendarDays },
      ],
    },
    {
      label: "Account",
      items: [
        { title: "Profile", url: "/student/profile", icon: UserRound },
      ],
    },
  ],
}
