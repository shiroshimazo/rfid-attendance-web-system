import type { ReactNode } from "react"

import { AccountStatusBadge } from "@/components/AccountStatusBadge"
import { Badge } from "@/components/ui/Badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { Separator } from "@/components/ui/Separator"
import type { CurrentAccount } from "@/features/auth/Server"
import { formatTimestamp } from "@/lib/Format"

function DetailRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-all">{children}</dd>
    </div>
  )
}

/** Read-only view of the signed-in session. Nothing here can be edited. */
export function SessionCard({
  account,
  lastSignInAt,
}: {
  account: CurrentAccount
  lastSignInAt: string | null
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
      </CardHeader>

      <CardContent>
        <dl className="divide-y">
          <DetailRow label="Email">{account.email}</DetailRow>
          <DetailRow label="Role">
            <Badge variant="secondary">Student</Badge>
          </DetailRow>
          <DetailRow label="Status">
            <AccountStatusBadge status={account.status} />
          </DetailRow>
          <DetailRow label="Last sign-in">
            <span className="tabular-nums">
              {formatTimestamp(lastSignInAt)}
            </span>
          </DetailRow>
        </dl>

        <Separator className="my-4" />

        <p className="text-sm text-muted-foreground text-pretty">
          On shared computers, sign out from the sidebar account menu.
        </p>
      </CardContent>
    </Card>
  )
}
