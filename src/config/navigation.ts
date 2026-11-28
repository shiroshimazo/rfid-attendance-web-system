import { CalendarDays, ClipboardCheck, GraduationCap, Home, MessageSquareText, UserRound } from "lucide-react"
import { createElement, type ComponentType } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Analytics01Icon,
  Archive01Icon,
  Task01Icon,
  CalendarCheckIcon,
  CalendarClockIcon,
  Home04Icon,
  Mortarboard01Icon,
  ScanLineIcon,
  Settings02Icon,
  TeachingIcon,
  UsersIcon,
} from "@hugeicons/core-free-icons"

import type { UserRole } from "@/features/auth/roles"

function makeIcon(icon: typeof Home04Icon) {
  return function NavIcon({ className }: { className?: string }) {
    return createElement(HugeiconsIcon, { icon, className, "aria-hidden": true })
  }
}

const SystemLogsIcon = makeIcon(Task01Icon)
const ArchivesIcon = makeIcon(Archive01Icon)
const DashboardIcon = makeIcon(Home04Icon)
const TeachersIcon = makeIcon(TeachingIcon)
const StudentsIcon = makeIcon(UsersIcon)
const RfidIcon = makeIcon(ScanLineIcon)
const AttendanceIcon = makeIcon(CalendarCheckIcon)
const SchedulesIcon = makeIcon(CalendarClockIcon)
const AcademicIcon = makeIcon(Mortarboard01Icon)
const ReportsIcon = makeIcon(Analytics01Icon)
const SettingsIcon = makeIcon(Settings02Icon)

export interface NavigationItem {
  title: string
  url: string
  icon?: ComponentType<{ className?: string }>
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
      label: "Administration",
      items: [
        { title: "Dashboard", url: "/admin/dashboard", icon: DashboardIcon },
        { title: "Live Monitoring", url: "/admin/live-monitoring", icon: RfidIcon },
        { title: "Manage Teachers", url: "/admin/teachers", icon: TeachersIcon },
        { title: "Manage Students", url: "/admin/students", icon: StudentsIcon },
        { title: "Manage RFID Cards", url: "/admin/rfid-cards", icon: RfidIcon },
        { title: "Attendance", url: "/admin/attendance", icon: AttendanceIcon },
        { title: "Academic Setup", url: "/admin/academic", icon: AcademicIcon },
        {
          title: "Schedules", url: "/admin/schedules", icon: SchedulesIcon,
          items: [
            { title: "Subject Schedules", url: "/admin/schedules/subject-schedules" },
            { title: "Student Subject Enrollment", url: "/admin/schedules/student-subject-enrollment" },
            { title: "Class Schedules", url: "/admin/schedules/class-schedules" },
            { title: "Calendar", url: "/admin/schedules/calendar" },
          ],
        },
        { title: "Reports", url: "/admin/reports", icon: ReportsIcon },
        { title: "Archives", url: "/admin/archives", icon: ArchivesIcon },
        { title: "System Logs", url: "/admin/system-logs", icon: SystemLogsIcon },
        { title: "SMS Logs", url: "/admin/sms-logs", icon: MessageSquareText },
        { title: "Settings", url: "/admin/settings", icon: SettingsIcon },
      ],
    },
  ],
  teacher: [
    {
      label: "Teaching",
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
        { title: "Students", url: "/teacher/students", icon: StudentsIcon },
        { title: "Reports", url: "/teacher/reports", icon: ReportsIcon },
        { title: "Settings", url: "/teacher/settings", icon: SettingsIcon },
      ],
    },
  ],
  student: [
    {
      label: "Student Portal",
      items: [
        { title: "Home", url: "/student/dashboard", icon: Home },
        { title: "Current Enrollment", url: "/student/current-enrollment", icon: GraduationCap },
        { title: "Attendance", url: "/student/my-attendance", icon: ClipboardCheck },
        { title: "Calendar", url: "/student/calendar", icon: CalendarDays },
        { title: "Profile", url: "/student/profile", icon: UserRound },
      ],
    },
  ],
}
