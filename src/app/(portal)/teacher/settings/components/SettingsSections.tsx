"use client"

import * as React from "react"
import { CircleUser, ClipboardList, Lock } from "lucide-react"

import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"

type SettingsSectionId = "account" | "security" | "additional"

type SettingsSectionsProps = {
  accountSection: React.ReactNode
  securitySection: React.ReactNode
  additionalSection?: React.ReactNode
}

export function SettingsSections({
  accountSection,
  securitySection,
  additionalSection,
}: SettingsSectionsProps) {
  const [activeSectionId, setActiveSectionId] =
    React.useState<SettingsSectionId>("account")

  const sections = ([
    {
      id: "account",
      title: "Account",
      description: "Identity and contact details.",
      icon: CircleUser,
      content: accountSection,
    },
    {
      id: "security",
      title: "Security",
      description: "Password and session.",
      icon: Lock,
      content: securitySection,
    },
    {
      id: "additional",
      title: "Additional Information",
      description: "Teaching assignments.",
      icon: ClipboardList,
      content: additionalSection,
    },
  ] as const).filter((section) => section.content != null)

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] md:gap-6">
      <Card className="gap-0 py-0">
        <nav
          aria-label="Settings sections"
          className="flex gap-2 overflow-x-auto p-2 pb-3 lg:flex-col lg:overflow-visible lg:pb-2"
        >
          {sections.map((section) => {
            const Icon = section.icon
            const isActive = activeSectionId === section.id

            return (
              <Button
                key={section.id}
                type="button"
                variant={isActive ? "secondary" : "ghost"}
                aria-pressed={isActive}
                onClick={() => setActiveSectionId(section.id)}
                className="h-auto shrink-0 justify-start gap-3 px-4 py-3 text-left lg:w-full"
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                <span className="flex flex-col items-start gap-0.5">
                  <span>{section.title}</span>
                  <span className="hidden text-xs font-normal text-muted-foreground lg:block">
                    {section.description}
                  </span>
                </span>
              </Button>
            )
          })}
        </nav>
      </Card>

      <div className="min-w-0">
        {sections.map((section) => (
          <section
            key={section.id}
            aria-label={section.title}
            className={activeSectionId === section.id ? undefined : "hidden"}
          >
            <div className="mb-4 space-y-1 md:mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-balance">
                {section.title}
              </h2>
              <p className="text-sm text-muted-foreground text-pretty">
                {section.description}
              </p>
            </div>
            {section.content}
          </section>
        ))}
      </div>
    </div>
  )
}
