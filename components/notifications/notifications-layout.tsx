"use client"

import type React from "react"
import { useState } from "react"
import { ArrowRight, Bell, Camera, Heart, MessageCircle, UserPlus } from "lucide-react"
import { Sidebar } from "@/components/feed/sidebar"
import { useAuth } from "@/context/auth-context"

interface Notification {
  id: string
  type: "like" | "comment" | "follow" | "post"
  actor: string
  actorAvatar: string
  action: string
  target?: string
  timestamp: string
  read: boolean
}

export function NotificationsLayout() {
  const { user } = useAuth()
  const isCreator = user?.role === "creator"
  const [notifications] = useState<Notification[]>([
    {
      id: "1",
      type: "like",
      actor: "sarah_creates",
      actorAvatar: "/placeholder.svg?height=40&width=40",
      action: "liked your post",
      target: "Mountain Peak",
      timestamp: "5 minutes ago",
      read: false,
    },
    {
      id: "2",
      type: "comment",
      actor: "mike_travel",
      actorAvatar: "/placeholder.svg?height=40&width=40",
      action: "commented on your post",
      target: "Mountain Peak",
      timestamp: "15 minutes ago",
      read: false,
    },
    {
      id: "3",
      type: "follow",
      actor: "design_lab",
      actorAvatar: "/placeholder.svg?height=40&width=40",
      action: "started following you",
      timestamp: "1 hour ago",
      read: true,
    },
    {
      id: "4",
      type: "like",
      actor: "alex_photos",
      actorAvatar: "/placeholder.svg?height=40&width=40",
      action: "liked your post",
      target: "Ocean Sunset",
      timestamp: "3 hours ago",
      read: true,
    },
    {
      id: "5",
      type: "post",
      actor: "nature_explorer",
      actorAvatar: "/placeholder.svg?height=40&width=40",
      action: "posted a new photo",
      target: "Forest Walk",
      timestamp: "5 hours ago",
      read: true,
    },
  ])

  const [filterType, setFilterType] = useState<"all" | "likes" | "comments" | "follows">("all")

  const getNotificationIcon = (type: string): React.ReactNode => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-rose-500" />
      case "comment":
        return <MessageCircle className="w-5 h-5 text-primary" />
      case "follow":
        return <UserPlus className="w-5 h-5 text-emerald-500" />
      case "post":
        return <Camera className="w-5 h-5 text-indigo-500" />
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />
    }
  }

  const filtered =
    filterType === "all"
      ? notifications
      : notifications.filter((n) => {
          if (filterType === "likes") return n.type === "like"
          if (filterType === "comments") return n.type === "comment"
          if (filterType === "follows") return n.type === "follow"
          return true
        })

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar onCreateClick={() => {}} isCreator={isCreator} />

      <main className="flex-1 md:ml-64 overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-2xl mx-auto">
          <div className="sticky top-0 bg-surface/80 backdrop-blur border-b border-border p-6 z-20">
            <h1 className="text-3xl font-bold text-foreground mb-2">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-primary">
                {unreadCount} new notification{unreadCount > 1 ? "s" : ""}
              </p>
            )}
          </div>

          <div className="flex gap-2 p-6 border-b border-border sticky top-24 bg-surface/80 backdrop-blur z-10">
            {[
              { id: "all", label: "All" },
              { id: "likes", label: "Likes" },
              { id: "comments", label: "Comments" },
              { id: "follows", label: "Follows" },
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setFilterType(filter.id as any)}
                className={`px-4 py-2 rounded-full font-semibold transition ${
                  filterType === filter.id
                    ? "bg-primary text-white"
                    : "bg-surface-light text-foreground hover:bg-surface border border-border"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-border">
            {filtered.length === 0 ? (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4 text-muted-foreground">
                  <Bell className="w-10 h-10" />
                </div>
                <p className="text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              filtered.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-6 hover:bg-surface-light transition cursor-pointer border-l-4 ${
                    notification.read ? "border-transparent" : "border-primary"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary">
                      {getNotificationIcon(notification.type)}
                    </div>

                    <img
                      src={notification.actorAvatar || "/placeholder.svg"}
                      alt={notification.actor}
                      className="w-12 h-12 rounded-full"
                    />

                    <div className="flex-1">
                      <p className="text-foreground">
                        <span className="font-semibold">{notification.actor}</span>{" "}
                        <span className="text-muted-foreground">{notification.action}</span>
                        {notification.target && (
                          <span className="font-semibold text-primary"> {notification.target}</span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{notification.timestamp}</p>
                    </div>

                    <button className="text-primary hover:text-primary/80 font-semibold transition" aria-label="Open">
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
