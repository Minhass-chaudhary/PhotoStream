"use client"

import { Home, Compass, User, LogOut } from "lucide-react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/context/auth-context"

interface SidebarProps {
  onCreateClick?: () => void
  isCreator?: boolean
}

export function Sidebar({ onCreateClick = () => {}, isCreator = false }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const desktopMenuItems = [
    { icon: Home, label: "Home", href: "/feed" },
    { icon: Compass, label: "Explore", href: "/explore" },
    { icon: User, label: "Profile", href: "/profile" },
  ]

  const mobileMenuItems = [
    { icon: Home, label: "Home", href: "/feed", type: "link" as const },
    { icon: Compass, label: "Explore", href: "/explore", type: "link" as const },
    { icon: LogOut, label: "Logout", type: "action" as const },
  ]

  return (
    <>
      <aside className="hidden md:flex flex-col w-64 bg-gradient-to-b from-sidebar to-sidebar/80 border-r border-border/60 p-6 fixed h-screen left-0 top-16 shadow-[0_15px_60px_-40px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <div className="rounded-2xl border border-border/60 bg-card/40 p-3 mb-4 shadow-inner">
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Navigate</div>
          <nav className="space-y-2">
            {desktopMenuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className="flex items-center gap-3 px-4 py-3 text-foreground/90 rounded-xl transition bg-gradient-to-r from-transparent to-transparent hover:from-primary/10 hover:to-primary/5 hover:-translate-y-0.5 border border-transparent hover:border-border/60"
                >
                  <div className="p-2 rounded-lg bg-secondary/60 text-primary shadow-sm">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-semibold">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="w-full mt-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/60 hover:bg-secondary/80 text-destructive border border-border/50 transition shadow-inner"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-semibold">Logout</span>
        </button>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card/95 border-t border-border/70 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.35)] backdrop-blur-xl z-50">
        <ul className="grid grid-cols-3 h-full">
          {mobileMenuItems.map((item) => {
            const Icon = item.icon
            const active = item.type === "link" && location.pathname === item.href
            return (
              <li key={item.label} className="flex items-center justify-center">
                {item.type === "link" ? (
                  <Link
                    to={item.href}
                    className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold transition px-4 py-2 rounded-full -translate-y-1 ${
                      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                    aria-label={item.label}
                  >
                    <span
                      className={`flex items-center justify-center w-10 h-10 rounded-full border ${
                        active ? "border-primary bg-primary/10" : "border-transparent bg-secondary/60"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    {item.label}
                  </Link>
                ) : (
                  <button
                    onClick={handleLogout}
                    className="flex flex-col items-center justify-center gap-1 text-xs font-semibold transition px-4 py-2 rounded-full -translate-y-1 text-muted-foreground hover:text-destructive"
                    aria-label="Logout"
                  >
                    <span className="flex items-center justify-center w-10 h-10 rounded-full border border-transparent bg-secondary/60">
                      <Icon className="w-5 h-5" />
                    </span>
                    Logout
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
