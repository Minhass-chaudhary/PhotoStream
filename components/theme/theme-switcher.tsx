"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/context/theme-context"

export function ThemeSwitcher() {
  const { mode, setMode } = useTheme()

  return (
    <div className="flex rounded-full border border-border overflow-hidden">
      <button
        onClick={() => setMode("light")}
        className={`px-2 py-1 text-[11px] flex items-center gap-1 ${
          mode === "light" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
        }`}
        aria-label="Light mode"
      >
        <Sun className="w-3 h-3" /> Light
      </button>
      <button
        onClick={() => setMode("dark")}
        className={`px-2 py-1 text-[11px] flex items-center gap-1 ${
          mode === "dark" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
        }`}
        aria-label="Dark mode"
      >
        <Moon className="w-3 h-3" /> Dark
      </button>
    </div>
  )
}
