"use client"

import { Search, UploadCloud, LogOut } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/context/auth-context"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface HeaderProps {
  isCreator: boolean
  onCreateClick: () => void
  onSearchChange?: (value: string) => void
  searchValue?: string
  searchPlaceholder?: string
  showSearch?: boolean
}

export function Header({
  isCreator,
  onCreateClick,
  onSearchChange,
  searchValue,
  searchPlaceholder,
  showSearch = true,
}: HeaderProps) {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const [showMenu, setShowMenu] = useState(false)
  const [searchTerm, setSearchTerm] = useState(searchValue || "")
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const mobileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setSearchTerm(searchValue || "")
  }, [searchValue])

  useEffect(() => {
    if (mobileSearchOpen && showSearch) {
      const timer = setTimeout(() => mobileInputRef.current?.focus(), 80)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [mobileSearchOpen, showSearch])

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const handleSearch = (event?: React.FormEvent) => {
    event?.preventDefault()
    const term = onSearchChange ? searchTerm : searchTerm.trim()
    if (onSearchChange) {
      onSearchChange(term)
      return
    }
    if (!term) return
    navigate(`/search?q=${encodeURIComponent(term)}`)
  }

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    if (onSearchChange) {
      onSearchChange(value)
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-card/70 backdrop-blur-xl border-b border-border shadow-[0_10px_30px_-15px_rgba(0,0,0,0.6)]">
      <div className="max-w-full px-4 md:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo */}
        <Link to="/feed" className="font-extrabold text-2xl text-primary tracking-tight flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg">
            PS
          </span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">PhotoStream</span>
        </Link>

        {/* Search Bar - Desktop */}
        {showSearch && (
          <div className="hidden md:flex flex-1 max-w-md mx-4 lg:mx-8">
            <form className="w-full relative" onSubmit={handleSearch}>
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={searchPlaceholder || "Search photos..."}
                className="w-full pl-10 pr-4 py-2 border border-border/60 rounded-full bg-input/80 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-inner"
              />
            </form>
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden lg:block">
            <ThemeSwitcher />
          </div>
          {isCreator && (
            <button
              onClick={onCreateClick}
              className="flex sm:hidden items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition"
              aria-label="Create"
            >
              <UploadCloud className="w-5 h-5" />
            </button>
          )}
          {isCreator && (
            <button
              onClick={onCreateClick}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full font-semibold transition"
            >
              <UploadCloud className="w-4 h-4" />
              Create
            </button>
          )}

          {showSearch && (
            <button
              className="p-2 hover:bg-secondary rounded-full transition"
              onClick={() => {
                if (onSearchChange) {
                  setMobileSearchOpen((prev) => !prev)
                } else {
                  searchTerm ? handleSearch() : navigate("/search")
                }
              }}
              aria-label="Search"
            >
              <Search className="w-5 h-5 md:hidden text-foreground" />
            </button>
          )}

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-full transition bg-secondary/70 hover:bg-secondary shadow-inner border border-border/60"
            >
              <span className="text-sm font-semibold text-foreground max-w-[120px] truncate hidden sm:block">
                {user?.username || "You"}
              </span>
              <Avatar className="h-10 w-10 ring-2 ring-primary/15">
                <AvatarImage
                  src={
                    user?.profile_picture_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.username || "you")}`
                  }
                  alt={user?.username || "You"}
                />
                <AvatarFallback>{(user?.username || "U").slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-3 w-56 bg-card/95 backdrop-blur-xl border border-border/70 rounded-2xl shadow-[0_20px_60px_-35px_rgba(0,0,0,0.8)] p-2 space-y-1">
                <div className="px-3 py-2 rounded-xl bg-secondary/60 border border-border/60">
                  <p className="text-sm font-semibold text-foreground truncate">{user?.username || "You"}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email || "Not signed in"}</p>
                </div>
                {isCreator && (
                  <button
                    onClick={() => {
                      onCreateClick()
                      setShowMenu(false)
                    }}
                    className="w-full text-left px-4 py-2 rounded-xl text-foreground hover:bg-primary/10 hover:text-primary transition flex items-center gap-2"
                  >
                    <UploadCloud className="w-4 h-4" />
                    Create
                  </button>
                )}
                <div className="lg:hidden px-2 pb-2">
                  <ThemeSwitcher />
                </div>
                <Link
                  to="/profile"
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-2 rounded-xl text-foreground hover:bg-primary/10 hover:text-primary transition"
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 rounded-xl text-destructive hover:bg-destructive/10 transition flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileSearchOpen && onSearchChange && showSearch && (
        <div className="px-4 pb-3 md:hidden">
          <form className="relative" onSubmit={handleSearch}>
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              ref={mobileInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={searchPlaceholder || "Search photos..."}
              className="w-full pl-10 pr-4 py-2 border border-border/60 rounded-full bg-input/80 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-inner"
            />
          </form>
        </div>
      )}
    </header>
  )
}
