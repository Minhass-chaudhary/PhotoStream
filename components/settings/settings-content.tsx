"use client"

import { useState } from "react"
import { ArrowUpRight, Image as ImageIcon, Lock, LogOut, Mail, Phone, Star, Trash2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/auth-context"
import { DiscoveryPanel } from "@/components/settings/discovery-panel"
import { RoleSync } from "@/components/settings/role-sync"
import { uploadProfilePicture } from "@/services/auth.service"

interface SettingsContentProps {
  activeSection: "account" | "help"
}

export function SettingsContent({ activeSection }: SettingsContentProps) {
  const navigate = useNavigate()
  const { user, logout, upgradeToCreator, refreshUser } = useAuth()
  const [accountSettings, setAccountSettings] = useState({
    email: user?.email || "alex@example.com",
    phone: "+1 (555) 123-4567",
  })

  const [upgradeMessage, setUpgradeMessage] = useState("")
  const [upgradeLoading, setUpgradeLoading] = useState(false)
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null)
  const [profilePicUploading, setProfilePicUploading] = useState(false)
  const [profilePicError, setProfilePicError] = useState("")

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const handleUpgrade = async () => {
    setUpgradeLoading(true)
    setUpgradeMessage("")
    try {
      await upgradeToCreator()
      await refreshUser()
      setUpgradeMessage("Upgraded to creator. If you still see consumer, sync role or re-login.")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upgrade failed. Please try again."
      setUpgradeMessage(msg)
    } finally {
      setUpgradeLoading(false)
    }
  }

  return (
    <div className="flex-1 p-6 md:p-8 overflow-y-auto">
      {activeSection === "account" && (
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-foreground mb-2">Account Settings</h1>
          <p className="text-muted-foreground mb-8">Manage your account information and security</p>

          <div className="space-y-4">
            <RoleSync />
            {user?.role === "consumer" && (
              <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <Star className="w-4 h-4 text-primary" />
                    Upgrade to Creator
                  </p>
                  <p className="text-sm text-muted-foreground">Unlock uploading and creator-only features.</p>
                  {upgradeMessage && <p className="text-xs text-muted-foreground mt-1">{upgradeMessage}</p>}
                </div>
                <button
                  onClick={handleUpgrade}
                  disabled={upgradeLoading}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition disabled:opacity-50"
                >
                  {upgradeLoading ? "Upgrading..." : "Upgrade"}
                </button>
              </div>
            )}

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-foreground mb-2">Email Address</label>
                  <input
                    type="email"
                    value={accountSettings.email}
                    onChange={(e) => setAccountSettings({ ...accountSettings, email: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 mb-3"
                  />
                  <button className="text-sm text-primary hover:text-primary/80 transition font-medium">Change Email</button>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-foreground mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={accountSettings.phone}
                    onChange={(e) => setAccountSettings({ ...accountSettings, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 mb-3"
                  />
                  <button className="text-sm text-primary hover:text-primary/80 transition font-medium">Update Phone</button>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Lock className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-foreground mb-2">Password</label>
                  <p className="text-sm text-muted-foreground mb-3">Change your password to keep your account secure</p>
                  <button className="text-sm text-primary hover:text-primary/80 transition font-medium">
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <ImageIcon className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-foreground mb-2">Profile Picture</label>
                  <p className="text-sm text-muted-foreground mb-3">Upload an avatar to show across PhotoStream.</p>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setProfilePicError("")
                        const file = e.target.files?.[0] || null
                        setProfilePicFile(file)
                      }}
                      className="text-sm"
                    />
                    <button
                      onClick={async () => {
                        if (!profilePicFile) {
                          setProfilePicError("Please choose an image first.")
                          return
                        }
                        setProfilePicUploading(true)
                        setProfilePicError("")
                        try {
                          await uploadProfilePicture(profilePicFile)
                          await refreshUser()
                        } catch (err) {
                          const msg = err instanceof Error ? err.message : "Upload failed. Please try again."
                          setProfilePicError(msg)
                        } finally {
                          setProfilePicUploading(false)
                        }
                      }}
                      disabled={!profilePicFile || profilePicUploading}
                      className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition disabled:opacity-50"
                    >
                      {profilePicUploading ? "Uploading..." : "Upload"}
                    </button>
                  </div>
                  {profilePicError && <p className="text-xs text-destructive mt-2">{profilePicError}</p>}
                  {user?.profile_picture_url && (
                    <div className="mt-3 flex items-center gap-2">
                      <img
                        src={user.profile_picture_url}
                        alt={user.username}
                        className="w-12 h-12 rounded-full border border-border"
                      />
                      <span className="text-sm text-muted-foreground">Current profile picture</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-6 mt-8">
              <h3 className="text-lg font-semibold text-destructive mb-4">Danger Zone</h3>
              <div className="space-y-3">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground px-6 py-3 rounded-lg font-semibold transition"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
                <button className="w-full flex items-center justify-center gap-2 bg-destructive/20 hover:bg-destructive/30 text-destructive px-6 py-3 rounded-lg font-semibold border border-destructive/30 transition">
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === "help" && (
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-foreground mb-2">Help & Support</h1>
          <p className="text-muted-foreground mb-8">Get help and support from our team</p>

          <DiscoveryPanel />

          <div className="space-y-4 mt-6">
            <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
              <h3 className="font-semibold text-foreground mb-2">Frequently Asked Questions</h3>
              <p className="text-sm text-muted-foreground mb-4">Find answers to common questions about PhotoStream</p>
              <a
                href="#"
                className="text-primary hover:text-primary/80 transition font-medium text-sm inline-flex items-center gap-1"
              >
                Visit FAQ <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
              <h3 className="font-semibold text-foreground mb-2">Contact Support</h3>
              <p className="text-sm text-muted-foreground mb-4">Need help? Get in touch with our support team</p>
              <a
                href="mailto:support@photostream.com"
                className="text-primary hover:text-primary/80 transition font-medium text-sm inline-flex items-center gap-1"
              >
                Email Support <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
              <h3 className="font-semibold text-foreground mb-2">Report a Problem</h3>
              <p className="text-sm text-muted-foreground mb-4">Help us improve by reporting bugs or issues</p>
              <a
                href="#"
                className="text-primary hover:text-primary/80 transition font-medium text-sm inline-flex items-center gap-1"
              >
                Report Issue <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="bg-secondary border border-border rounded-lg p-6">
              <h3 className="font-semibold text-foreground mb-2">App Version</h3>
              <p className="text-sm text-muted-foreground">PhotoStream v1.0.0</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
