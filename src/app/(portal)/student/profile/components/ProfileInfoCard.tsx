import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { Separator } from "@/components/ui/Separator"
import type { StudentProfile } from "@/features/profiles/StudentProfile"
import { initialsOf } from "@/lib/Format"

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm text-pretty break-all">{value}</dd>
    </div>
  )
}

/** Read-only identity card. Nothing here can be edited from this page. */
export function ProfileInfoCard({ profile }: { profile: StudentProfile }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student details</CardTitle>
        <CardDescription className="text-pretty">
          Contact an administrator for changes.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="size-16">
            {profile.profilePicture ? (
              <AvatarImage src={profile.profilePicture} alt="" />
            ) : null}
            <AvatarFallback className="text-base">
              {initialsOf(profile.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-balance">
              {profile.fullName}
            </p>
            <p className="font-mono text-sm text-muted-foreground tabular-nums">
              {profile.studentId}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{profile.yearLevel}</Badge>
          <Badge variant="outline">{profile.section}</Badge>
          <Badge variant="outline">{profile.campus}</Badge>
        </div>

        <Separator />

        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Student ID" value={profile.studentId} />
          <DetailRow label="Email" value={profile.email} />
          <DetailRow
            label="Phone"
            value={profile.contactNumber ?? "—"}
          />
          <DetailRow label="Campus" value={profile.campus} />
        </dl>
      </CardContent>
    </Card>
  )
}
