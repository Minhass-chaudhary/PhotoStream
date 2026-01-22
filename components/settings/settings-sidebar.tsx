"use client"

import { Settings, HelpCircle } from "lucide-react"

interface SettingsSidebarProps {
  activeSection: "account" | "help"
  setActiveSection: (section: "account" | "help") => void
}

export function SettingsSidebar({ activeSection, setActiveSection }: SettingsSidebarProps) {
  const sections = [
    { id: "account" as const, label: "Account", icon: Settings },
    { id: "help" as const, label: "Help & Support", icon: HelpCircle },
  ]

  return (
    <aside className="w-full lg:w-56 border-b lg:border-b-0 lg:border-r border-border p-6 bg-card overflow-y-auto">
      <h2 className="text-xl font-bold text-foreground mb-6">Settings</h2>
      <nav className="space-y-1">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-3 ${
                activeSection === section.id
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="w-5 h-5" />
              {section.label}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
