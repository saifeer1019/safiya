"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import Link from "next/link"
import { io, type Socket } from "socket.io-client"
import {
  ArrowLeft,
  Send,
  MessageCircle,
  ExternalLink,
  Phone,
  Mail,
  User,
  BadgeCheck,
  AlertCircle,
  Building2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface ChatMessage {
  id: number
  role: "user" | "agent"
  content: string
  created_at: string
}

interface LeadDetail {
  id: number
  name: string
  email: string
  phone: string
  status: string
  budget: string
  property_interest: string
  notes: string
  next_follow_up?: string
}

interface SessionMeta {
  id: string
  lead_id: number | null
  listing_id: number
  listing_address: string
  listing_price: string
  conversation_kind: "listing_specific" | "general_realtor"
  realtor_key: string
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
  unread_for_agent: number
  next_follow_up_at: string | null
}

interface Props {
  sessionId: string
  initialSession: SessionMeta
  initialMessages: ChatMessage[]
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })
}

function labelize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
}

export default function AgentChatView({ sessionId, initialSession, initialMessages }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [sessionMeta, setSessionMeta] = useState<SessionMeta>(initialSession)
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [connected, setConnected] = useState(false)
  const [sendError, setSendError] = useState("")
  const [savingMeta, setSavingMeta] = useState(false)
  const [lead, setLead] = useState<LeadDetail | null>(null)
  const [leadDraft, setLeadDraft] = useState({ status: "Warm", budget: "", propertyInterest: "", notes: "", nextFollowUp: "" })
  const [savingLead, setSavingLead] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    const socket = io({ path: "/socket.io" })
    socketRef.current = socket

    socket.on("connect", () => {
      setConnected(true)
      setSendError("")
      socket.emit("join-session", { sessionId, role: "agent" })
    })
    socket.on("disconnect", () => setConnected(false))

    socket.on("new-message", (msg: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev
        return [...prev, msg]
      })
      setSessionMeta((prev) => ({
        ...prev,
        unread_for_agent: msg.role === "user" ? prev.unread_for_agent + 1 : 0,
      }))
      setSending(false)
      setSendError("")
    })

    socket.on("message-error", (payload?: { error?: string }) => {
      setSending(false)
      setSendError(payload?.error || "Message failed to send.")
    })

    return () => {
      socket.disconnect()
    }
  }, [sessionId])

  useEffect(() => {
    fetch(`/api/chat/sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mark_read_for: "agent" }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setSessionMeta((prev) => ({ ...prev, unread_for_agent: data.unread_for_agent ?? 0 }))
        }
      })
      .catch(() => {})
  }, [sessionId])

  useEffect(() => {
    if (!sessionMeta.lead_id) return
    fetch(`/api/crm/leads/${sessionMeta.lead_id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LeadDetail | null) => {
        if (!data) return
        setLead(data)
        setLeadDraft({
          status: data.status || "Warm",
          budget: data.budget || "",
          propertyInterest: data.property_interest || "",
          notes: data.notes || "",
          nextFollowUp: data.next_follow_up ? new Date(data.next_follow_up).toISOString().slice(0, 16) : "",
        })
      })
      .catch(() => {})
  }, [sessionMeta.lead_id])

  const sendMessage = () => {
    const text = input.trim()
    if (!text || sending || !socketRef.current) return
    setInput("")
    setSending(true)
    setSendError("")
    socketRef.current.emit("send-message", { sessionId, role: "agent", content: text })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const saveSessionMeta = async () => {
    setSavingMeta(true)
    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: sessionMeta.status,
          priority: sessionMeta.priority,
          preferred_contact_method: sessionMeta.preferred_contact_method,
          inquiry_intent: sessionMeta.inquiry_intent,
          next_follow_up_at: sessionMeta.next_follow_up_at ? new Date(sessionMeta.next_follow_up_at).toISOString() : null,
        }),
      })
      if (!res.ok) throw new Error("Failed to save conversation settings")
      const data = await res.json()
      setSessionMeta((prev) => ({
        ...prev,
        status: data.status,
        priority: data.priority,
        preferred_contact_method: data.preferred_contact_method,
        inquiry_intent: data.inquiry_intent,
        next_follow_up_at: data.next_follow_up_at,
      }))
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Failed to save conversation settings.")
    } finally {
      setSavingMeta(false)
    }
  }

  const saveLead = async () => {
    if (!sessionMeta.lead_id || !lead) return
    setSavingLead(true)
    try {
      const res = await fetch(`/api/crm/leads/${sessionMeta.lead_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          status: leadDraft.status,
          propertyInterest: leadDraft.propertyInterest,
          budget: leadDraft.budget,
          notes: leadDraft.notes,
          nextFollowUp: leadDraft.nextFollowUp ? new Date(leadDraft.nextFollowUp).toISOString() : null,
        }),
      })
      if (!res.ok) throw new Error("Failed to update linked lead")
      const data = await res.json()
      setLead(data)
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Failed to update linked lead.")
    } finally {
      setSavingLead(false)
    }
  }

  const whatsappTarget = sessionMeta.user_phone || sessionMeta.realtor_phone
  const whatsappUrl = whatsappTarget
    ? `https://wa.me/${whatsappTarget.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${sessionMeta.user_name}, following up on your inquiry.`)}`
    : null

  const sessionContext =
    sessionMeta.conversation_kind === "general_realtor" ? "General inquiry with Safiyya" : "Listing-specific conversation"

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background px-4 py-3">
          <Link href="/messages" className="text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{sessionMeta.user_name}</p>
            {sessionMeta.listing_address ? (
              <p className="truncate text-xs text-muted-foreground">
                <Link href={`/listings/${sessionMeta.listing_id}`} className="inline-flex items-center gap-1 transition-colors hover:text-primary">
                  {sessionMeta.listing_address}
                  {sessionMeta.listing_price && ` · ${sessionMeta.listing_price}`}
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </p>
            ) : (
              <p className="truncate text-xs text-muted-foreground">General inquiry with {sessionMeta.realtor_name || "Safiyya Khan"}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#20c05a]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Move to WhatsApp</span>
              </a>
            )}
            <div className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-amber-500"}`} title={connected ? "Connected" : "Reconnecting..."} />
          </div>
        </header>

        <div className="border-b bg-muted/20 px-4 py-3">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 rounded-xl border bg-background p-3">
            <Badge variant="outline">{labelize(sessionMeta.status)}</Badge>
            <Badge variant="outline">{labelize(sessionMeta.priority)} priority</Badge>
            <Badge variant="outline">{sessionContext}</Badge>
            <Badge variant="outline">Intent: {labelize(sessionMeta.inquiry_intent)}</Badge>
            <Badge variant="outline">Prefers {labelize(sessionMeta.preferred_contact_method)}</Badge>
            {sessionMeta.unread_for_agent > 0 && (
              <Badge className="bg-amber-500 text-white hover:bg-amber-500">{sessionMeta.unread_for_agent} unread</Badge>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="mx-auto max-w-4xl space-y-4">
            {messages.map((msg, i) => {
              const isAgent = msg.role === "agent"
              const showLabel = i === 0 || messages[i - 1].role !== msg.role

              return (
                <div key={msg.id} className={`flex gap-2 ${isAgent ? "justify-end" : "justify-start"}`}>
                  {!isAgent && (
                    <div
                      className={`mb-1 flex h-7 w-7 flex-shrink-0 items-center justify-center self-end rounded-full bg-muted text-xs font-bold uppercase text-muted-foreground ${showLabel ? "opacity-100" : "opacity-0"}`}
                    >
                      {sessionMeta.user_name.charAt(0)}
                    </div>
                  )}
                  <div className={`flex max-w-[72%] flex-col ${isAgent ? "items-end" : "items-start"}`}>
                    {showLabel && (
                      <span className={`mb-1 text-xs text-muted-foreground ${isAgent ? "mr-1" : "ml-1"}`}>
                        {isAgent ? "You" : sessionMeta.user_name}
                      </span>
                    )}
                    <div
                      className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${isAgent ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted text-foreground"}`}
                    >
                      {msg.content}
                    </div>
                    <span className={`mt-1 text-[10px] text-muted-foreground ${isAgent ? "mr-1" : "ml-1"}`}>
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                </div>
              )
            })}

            {sending && (
              <div className="flex justify-end">
                <div className="rounded-2xl rounded-br-sm bg-primary/20 px-4 py-3">
                  <div className="flex h-4 items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        <div className="border-t bg-background px-4 py-3">
          <div className="mx-auto max-w-4xl">
            {sendError && (
              <p className="mb-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{sendError}</p>
            )}
            <div className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Reply to client... (Enter to send)"
                rows={1}
                className="min-h-[42px] max-h-32 resize-none overflow-y-auto py-2.5 leading-relaxed"
                disabled={sending}
              />
              <Button size="icon" onClick={sendMessage} disabled={!input.trim() || sending || !connected} className="h-[42px] w-[42px] flex-shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <aside className="hidden w-80 flex-shrink-0 overflow-y-auto border-l bg-muted/30 lg:block">
        <div className="space-y-5 p-5">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Client Summary</p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-sm font-medium">{sessionMeta.user_name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <a href={`mailto:${sessionMeta.user_email}`} className="truncate text-sm text-primary hover:underline">
                  {sessionMeta.user_email}
                </a>
              </div>
              {sessionMeta.user_phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <a href={`tel:${sessionMeta.user_phone}`} className="text-sm hover:underline">
                    {sessionMeta.user_phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Realtor</p>
            <div className="rounded-xl border border-border bg-background p-4 text-sm">
              <div className="flex items-center gap-2 text-foreground">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="font-medium">{sessionMeta.realtor_name || "Safiyya Khan"}</span>
              </div>
              {sessionMeta.realtor_email && (
                <a href={`mailto:${sessionMeta.realtor_email}`} className="mt-2 block text-primary hover:underline">
                  {sessionMeta.realtor_email}
                </a>
              )}
              {sessionMeta.realtor_phone && (
                <a href={`tel:${sessionMeta.realtor_phone}`} className="mt-1 block text-foreground hover:underline">
                  {sessionMeta.realtor_phone}
                </a>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Conversation Workflow</p>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Status</label>
                <select
                  value={sessionMeta.status}
                  onChange={(e) => setSessionMeta((prev) => ({ ...prev, status: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="new">New</option>
                  <option value="active">Active</option>
                  <option value="qualified">Qualified</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Priority</label>
                <select
                  value={sessionMeta.priority}
                  onChange={(e) => setSessionMeta((prev) => ({ ...prev, priority: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Inquiry Intent</label>
                <select
                  value={sessionMeta.inquiry_intent}
                  onChange={(e) => setSessionMeta((prev) => ({ ...prev, inquiry_intent: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="tour">Schedule a tour</option>
                  <option value="price">Ask about price</option>
                  <option value="availability">Availability</option>
                  <option value="financing">Financing</option>
                  <option value="general">General</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Preferred Contact</label>
                <select
                  value={sessionMeta.preferred_contact_method}
                  onChange={(e) => setSessionMeta((prev) => ({ ...prev, preferred_contact_method: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Next Follow-up</label>
                <Input
                  type="datetime-local"
                  value={sessionMeta.next_follow_up_at ? new Date(sessionMeta.next_follow_up_at).toISOString().slice(0, 16) : ""}
                  onChange={(e) =>
                    setSessionMeta((prev) => ({
                      ...prev,
                      next_follow_up_at: e.target.value ? new Date(e.target.value).toISOString() : null,
                    }))
                  }
                />
              </div>
              <Button onClick={saveSessionMeta} disabled={savingMeta} className="w-full">
                {savingMeta ? "Saving..." : "Save Conversation"}
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Linked Lead</p>
              {sessionMeta.lead_id ? (
                <Link href={`/admin/crm/${sessionMeta.lead_id}`} className="text-xs text-primary hover:underline">
                  Open lead
                </Link>
              ) : (
                <Badge variant="outline">No lead</Badge>
              )}
            </div>

            {lead ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <BadgeCheck className="h-4 w-4 text-primary" />
                  Lead #{lead.id}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Lead Status</label>
                  <select
                    value={leadDraft.status}
                    onChange={(e) => setLeadDraft((prev) => ({ ...prev, status: e.target.value }))}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="Hot">Hot</option>
                    <option value="Warm">Warm</option>
                    <option value="Cold">Cold</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Budget</label>
                  <Input value={leadDraft.budget} onChange={(e) => setLeadDraft((prev) => ({ ...prev, budget: e.target.value }))} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Property Interest</label>
                  <Input value={leadDraft.propertyInterest} onChange={(e) => setLeadDraft((prev) => ({ ...prev, propertyInterest: e.target.value }))} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Lead Notes</label>
                  <Textarea
                    rows={5}
                    value={leadDraft.notes}
                    onChange={(e) => setLeadDraft((prev) => ({ ...prev, notes: e.target.value }))}
                    className="min-h-[120px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Lead Follow-up</label>
                  <Input
                    type="datetime-local"
                    value={leadDraft.nextFollowUp}
                    onChange={(e) => setLeadDraft((prev) => ({ ...prev, nextFollowUp: e.target.value }))}
                  />
                </div>
                <Button onClick={saveLead} disabled={savingLead} variant="secondary" className="w-full">
                  {savingLead ? "Updating lead..." : "Update Lead"}
                </Button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background p-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Lead details will appear here once the linked CRM record loads.
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Session</p>
            <p className="text-xs text-muted-foreground">{sessionId.slice(0, 8)}...</p>
            <p className="mt-1 text-xs text-muted-foreground">{messages.length} messages</p>
            {messages[0] && <p className="mt-1 text-xs text-muted-foreground">Started {formatDate(messages[0].created_at)}</p>}
          </div>
        </div>
      </aside>
    </div>
  )
}
