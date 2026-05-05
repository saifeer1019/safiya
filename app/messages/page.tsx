"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import Link from "next/link"
import { io } from "socket.io-client"
import { MessageCircle, Home, Clock, ChevronRight, Filter } from "lucide-react"
import Navigation from "@/components/navigation"
import AdminAuthGuard from "@/components/admin-auth-guard"
import { Badge } from "@/components/ui/badge"

interface LastMessage {
  id: number
  role: "user" | "agent"
  content: string
  created_at: string
}

interface Session {
  id: string
  lead_id: number | null
  listing_id: number
  listing_address: string
  listing_price: string
  conversation_kind: "listing_specific" | "general_realtor"
  realtor_name: string
  realtor_email: string
  realtor_phone: string
  user_name: string
  user_email: string
  user_phone: string
  inquiry_intent: string
  preferred_contact_method: string
  status: string
  priority: string
  created_at: string
  last_message_at?: string
  unread_for_agent: number
  unread_for_user: number
  next_follow_up_at: string | null
  message_count: number
  needs_reply: boolean
  follow_up_due: boolean
  inbox_state: "new" | "awaiting_reply" | "follow_up_due" | "qualified" | "archived" | "active"
  last_message: LastMessage | null
}

type FilterKey = "all" | "new" | "awaiting_reply" | "follow_up_due" | "qualified" | "archived"

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function stateLabel(state: Session["inbox_state"]) {
  switch (state) {
    case "new":
      return "New"
    case "awaiting_reply":
      return "Needs reply"
    case "follow_up_due":
      return "Follow-up due"
    case "qualified":
      return "Qualified"
    case "archived":
      return "Archived"
    default:
      return "Active"
  }
}

function stateBadgeClass(state: Session["inbox_state"]) {
  switch (state) {
    case "new":
      return "bg-sky-100 text-sky-800 border-sky-200"
    case "awaiting_reply":
      return "bg-amber-100 text-amber-800 border-amber-200"
    case "follow_up_due":
      return "bg-rose-100 text-rose-800 border-rose-200"
    case "qualified":
      return "bg-emerald-100 text-emerald-800 border-emerald-200"
    case "archived":
      return "bg-slate-100 text-slate-700 border-slate-200"
    default:
      return "bg-muted text-foreground border-border"
  }
}

function MessageHub() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all")

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/chat/sessions", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setSessions(data.sessions ?? [])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSessions()

    const socket = io({ path: "/socket.io" })
    socket.emit("join-hub")

    socket.on("session-update", ({ sessionId, message }: { sessionId: string; message: LastMessage }) => {
      setSessions((prev) => {
        const existing = prev.find((session) => session.id === sessionId)
        if (!existing) {
          loadSessions()
          return prev
        }

        const unreadForAgent = message.role === "user" ? existing.unread_for_agent + 1 : 0
        return prev.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                last_message: message,
                message_count: session.message_count + 1,
                unread_for_agent: unreadForAgent,
                needs_reply: message.role === "user",
                inbox_state: message.role === "user" ? "awaiting_reply" : session.inbox_state,
              }
            : session,
        )
      })
    })

    return () => {
      socket.disconnect()
    }
  }, [loadSessions])

  const filteredSessions = useMemo(() => {
    const matchingSessions =
      activeFilter === "all" ? sessions : sessions.filter((session) => session.inbox_state === activeFilter)

    return [...matchingSessions].sort((a, b) => {
      const aTime = new Date(a.last_message?.created_at || a.last_message_at || a.created_at).getTime()
      const bTime = new Date(b.last_message?.created_at || b.last_message_at || b.created_at).getTime()
      return bTime - aTime
    })
  }, [activeFilter, sessions])

  const filterCounts = useMemo(
    () => ({
      all: sessions.length,
      new: sessions.filter((session) => session.inbox_state === "new").length,
      awaiting_reply: sessions.filter((session) => session.inbox_state === "awaiting_reply").length,
      follow_up_due: sessions.filter((session) => session.inbox_state === "follow_up_due").length,
      qualified: sessions.filter((session) => session.inbox_state === "qualified").length,
      archived: sessions.filter((session) => session.inbox_state === "archived").length,
    }),
    [sessions],
  )

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">Loading conversations...</div>
  }

  return (
    <div>
      <div className="border-b px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-2 flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <Filter className="h-3.5 w-3.5" />
            Inbox filters
          </div>
          {[
            ["all", "All"],
            ["new", "New"],
            ["awaiting_reply", "Needs reply"],
            ["follow_up_due", "Follow-up due"],
            ["qualified", "Qualified"],
            ["archived", "Archived"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFilter(key as FilterKey)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                activeFilter === key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-muted"
              }`}
            >
              {label} ({filterCounts[key as FilterKey]})
            </button>
          ))}
        </div>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center px-6 text-center">
          <MessageCircle className="mb-4 h-12 w-12 text-muted-foreground/40" />
          <p className="mb-1 font-semibold text-foreground">No conversations in this view</p>
          <p className="text-sm text-muted-foreground">New listing inquiries and follow-ups will appear here as customers start chatting.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {filteredSessions.map((session) => {
            const lastMsg = session.last_message
            const preview = lastMsg
              ? lastMsg.content.length > 100
                ? `${lastMsg.content.slice(0, 100)}...`
                : lastMsg.content
              : "No messages yet"
            const timeStr = lastMsg ? timeAgo(lastMsg.created_at) : timeAgo(session.created_at)
            const lastSenderLabel = lastMsg ? (lastMsg.role === "user" ? session.user_name : "You") : "No sender yet"

            return (
              <Link
                key={session.id}
                href={`/messages/${session.id}`}
                className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/50"
              >
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold uppercase text-primary">
                  {session.user_name.charAt(0)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{session.user_name}</span>
                    <span className="flex flex-shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {timeStr}
                    </span>
                  </div>

                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={stateBadgeClass(session.inbox_state)}>
                      {stateLabel(session.inbox_state)}
                    </Badge>
                    <Badge variant="outline">{session.priority} priority</Badge>
                    {session.unread_for_agent > 0 && (
                      <Badge className="bg-amber-500 text-white hover:bg-amber-500">{session.unread_for_agent} unread</Badge>
                    )}
                    {session.listing_address && (
                      <span className="flex min-w-0 items-center gap-1 truncate text-xs text-primary/80">
                        <Home className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">
                          {session.listing_address}
                          {session.listing_price && ` · ${session.listing_price}`}
                        </span>
                      </span>
                    )}
                    {session.realtor_name && (
                      <span className="truncate text-xs text-muted-foreground">
                        {session.conversation_kind === "general_realtor" ? "General inquiry with " : "Realtor: "}
                        {session.realtor_name}
                      </span>
                    )}
                  </div>

                  <p className="truncate text-xs text-muted-foreground">
                    Last sender: {lastSenderLabel} · Prefers {session.preferred_contact_method}
                  </p>
                  <p className="truncate text-sm leading-snug text-muted-foreground">{preview}</p>
                </div>

                <div className="flex flex-shrink-0 items-center gap-2">
                  {session.follow_up_due && <span className="text-xs font-medium text-rose-600">Due now</span>}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function MessagesPage() {
  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Messages</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">Prioritized customer conversations with lead workflow context</p>
            </div>
            <MessageCircle className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <MessageHub />
          </div>
        </div>
      </div>
    </AdminAuthGuard>
  )
}
