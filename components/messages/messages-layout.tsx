"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import { Sidebar } from "@/components/feed/sidebar"
import { useAuth } from "@/context/auth-context"

interface Conversation {
  id: string
  user: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread: boolean
}

interface Message {
  id: string
  sender: string
  text: string
  timestamp: string
}

export function MessagesLayout() {
  const { user } = useAuth()
  const isCreator = user?.role === "creator"
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: "1",
      user: "sarah_creates",
      avatar: "/placeholder.svg?height=48&width=48",
      lastMessage: "Thanks for the collaboration idea!",
      timestamp: "2 min",
      unread: true,
    },
    {
      id: "2",
      user: "mike_travel",
      avatar: "/placeholder.svg?height=48&width=48",
      lastMessage: "Love your recent posts!",
      timestamp: "1 hour",
      unread: false,
    },
    {
      id: "3",
      user: "design_lab",
      avatar: "/placeholder.svg?height=48&width=48",
      lastMessage: "Would love to work with you",
      timestamp: "3 hours",
      unread: false,
    },
  ])

  const [selectedConversation, setSelectedConversation] = useState("1")
  const [messageText, setMessageText] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "sarah_creates",
      text: "Hey! Love your recent photo series!",
      timestamp: "10:30 AM",
    },
    {
      id: "2",
      sender: "you",
      text: "Thank you! I had a lot of fun shooting them.",
      timestamp: "10:32 AM",
    },
    {
      id: "3",
      sender: "sarah_creates",
      text: "Would you be interested in collaborating?",
      timestamp: "10:35 AM",
    },
    {
      id: "4",
      sender: "you",
      text: "What did you have in mind?",
      timestamp: "10:36 AM",
    },
    {
      id: "5",
      sender: "sarah_creates",
      text: "Thanks for the collaboration idea!",
      timestamp: "10:38 AM",
    },
  ])

  const handleSendMessage = () => {
    if (messageText.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        sender: "you",
        text: messageText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
      setMessages([...messages, newMessage])
      setMessageText("")
    }
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar onCreateClick={() => {}} isCreator={isCreator} />

      <main className="flex-1 md:ml-64 overflow-y-auto pb-20 md:pb-0">
        <div className="flex h-full gap-6 p-6 max-w-6xl mx-auto">
          {/* Conversations List */}
          <div className="w-80 border border-border rounded-lg flex flex-col bg-surface">
            <div className="p-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground mb-3">Messages</h2>
              <input type="text" placeholder="Search conversations..." className="w-full px-3 py-2 text-sm" />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`w-full text-left p-4 transition ${
                    selectedConversation === conv.id
                      ? "bg-surface-light border-l-4 border-primary"
                      : "hover:bg-surface-light"
                  } ${conv.unread ? "bg-surface-light/50" : ""}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <img src={conv.avatar || "/placeholder.svg"} alt={conv.user} className="w-10 h-10 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-semibold text-sm ${conv.unread ? "text-foreground" : "text-foreground-muted"}`}
                      >
                        {conv.user}
                      </p>
                      <p className="text-xs text-foreground-muted truncate">{conv.lastMessage}</p>
                    </div>
                    {conv.unread && <div className="w-2 h-2 bg-primary rounded-full" />}
                  </div>
                  <p className="text-xs text-foreground-muted text-right">{conv.timestamp}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 border border-border rounded-lg flex flex-col bg-surface">
            {selectedConversation && (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={conversations.find((c) => c.id === selectedConversation)?.avatar || "/placeholder.svg"}
                      alt="chat"
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="font-semibold text-foreground">
                        {conversations.find((c) => c.id === selectedConversation)?.user}
                      </p>
                      <p className="text-xs text-foreground-muted">Active now</p>
                    </div>
                  </div>
                  <button className="text-foreground-muted hover:text-foreground transition">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === "you" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-xs px-4 py-2 rounded-lg ${
                          msg.sender === "you" ? "bg-primary text-white" : "bg-surface-light text-foreground"
                        }`}
                      >
                        <p className="text-sm">{msg.text}</p>
                        <p className="text-xs mt-1 opacity-70">{msg.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-border flex gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendMessage()
                    }}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                    className="bg-primary hover:bg-primary-hover disabled:bg-surface-light text-white disabled:text-foreground-muted px-6 py-2 rounded font-semibold transition"
                  >
                    Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
