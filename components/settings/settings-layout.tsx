"use client"

import { useState } from "react"
import { Sidebar } from "@/components/feed/sidebar"
import { Header } from "@/components/feed/header"
import { SettingsSidebar } from "@/components/settings/settings-sidebar"
import { SettingsContent } from "@/components/settings/settings-content"
import { SEO } from "@/components/seo/seo"
import { useAuth } from "@/context/auth-context"

export function SettingsLayout() {
  const { user } = useAuth()
  const isCreator = user?.role === "creator"
  const [activeSection, setActiveSection] = useState<"account" | "help">("account")

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Settings" description="Manage your PhotoStream preferences and account." />
      <Header isCreator={isCreator} onCreateClick={() => {}} showSearch={false} />

      <div className="flex flex-col md:flex-row pt-16 pb-20 md:pb-0">
        <Sidebar onCreateClick={() => {}} isCreator={isCreator} />

        <main className="flex-1 md:ml-64 overflow-hidden pb-20 md:pb-0">
          <div className="flex flex-col lg:flex-row h-full min-h-[calc(100vh-64px)]">
            <SettingsSidebar activeSection={activeSection} setActiveSection={setActiveSection} />
            <SettingsContent activeSection={activeSection} />
          </div>
        </main>
      </div>
    </div>
  )
}
