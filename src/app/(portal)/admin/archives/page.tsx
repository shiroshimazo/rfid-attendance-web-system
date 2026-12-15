import { ArchivesHeader } from "@/features/archives/ArchivesHeader"
import type { Metadata } from "next"
import { requireRole } from "@/features/auth/Server"
import { fetchArchiveDirectory } from "@/services/archives/Directory"
import { ArchivesPanel } from "@/features/archives/ArchivesPanel"
import { archiveCategories } from "@/features/archives/Model"
import { LiveRefresh } from "@/components/LiveRefresh"

export const metadata: Metadata = { title: "Archives" }
export const dynamic = "force-dynamic"

export default async function ArchivesPage() {
  await requireRole("admin")
  const directory = await fetchArchiveDirectory()
  return <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
    <LiveRefresh channel="live-admin-archives" tables={archiveCategories.map(category => category.key)} />
    <ArchivesHeader />
    <ArchivesPanel directory={directory} />
  </div>
}
