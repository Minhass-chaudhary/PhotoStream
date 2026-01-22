"use client"

import type React from "react"
import { Images, Heart } from "lucide-react"

interface ProfileTabsProps {
  role?: "creator" | "consumer"
  activeTab: "posts" | "liked"
  setActiveTab: (tab: "posts" | "liked") => void
}

export function ProfileTabs({ activeTab, setActiveTab, role }: ProfileTabsProps) {
  const tabs: Array<{ id: "posts" | "liked"; label: string; icon: React.ReactNode }> =
    role === "creator"
      ? [{ id: "posts", label: "Posts", icon: <Images className="w-4 h-4" /> }]
      : [{ id: "liked", label: "Liked", icon: <Heart className="w-4 h-4" /> }]

  return (
    <div className="border-b border-border">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-4 font-semibold transition border-b-2 ${
              activeTab === tab.id
                ? "text-primary border-primary"
                : "text-foreground-muted hover:text-foreground border-transparent"
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}
