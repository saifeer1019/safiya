"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import Link from "next/link"
import { io, type Socket } from "socket.io-client"
import { ArrowLeft, Send, Home, ShieldCheck, WifiOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

interface ChatMessage {
  id: number
  role: "user" | "agent"
  content: string
  created_at: string
}

interface Props {
  sessionId: string
  listingId: string
  listingAddress: string
  listingPrice: string
  conversationKind: "listing_specific" | "general_realtor"
  realtorName: string
  realtorEmail: string
  realtorPhone: string
  userName: string
  inquiryIntent: string
  initialMessages: ChatMessage[]
  accessToken: string
  historyUrl?: string
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function labelize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
}

export default function ChatView({
  sessionId,
  listingId,
  listingAddress,
  listingPrice,
  conversationKind,
  realtorName,
  realtorEmail,
  realtorPhone,
  userName,
  inquiryIntent,
  initialMessages,
  accessToken,
  historyUrl,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [connected, setConnected] = useState(false)
  const [sendError, setSendError] = useState("")
  const socketRef = useRef<Socket | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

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
      socket.emit("join-session", { sessionId, role: "user", token: accessToken })
    })

    socket.on("disconnect", () => setConnected(false))

    socket.on("new-message", (msg: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev
        return [...prev, msg]
      })
      setSending(false)
      setSendError("")
    })

    socket.on("message-error", (payload?: { error?: string }) => {
      setSending(false)
      setSendError(payload?.error || "We couldn't send that message. Please try again.")
    })

    return () => {
      socket.disconnect()
    }
  }, [accessToken, sessionId])

  const sendMessage = () => {
    const text = input.trim()
    if (!text || sending || !socketRef.current) return

    setInput("")
    setSending(true)
    setSendError("")
    socketRef.current.emit("send-message", {
      sessionId,
      role: "user",
      content: text,
      token: accessToken,
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const backHref = listingId && listingId !== "0" ? `/listings/${listingId}` : "/chat"

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur">
        <Link href={backHref} className="text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Home className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight">
                {realtorName ? `Chat with ${realtorName}` : "Your Realtor Chat"}
              </p>
              {listingAddress ? (
                <p className="truncate text-xs text-muted-foreground">
                  {listingAddress}
                  {listingPrice ? ` · ${listingPrice}` : ""}
                </p>
              ) : (
                <p className="truncate text-xs text-muted-foreground">General conversation with Safiyya Khan</p>
              )}
            </div>
          </div>
        </div>

        {historyUrl && (
          <Link href={historyUrl} className="text-xs text-primary transition-colors hover:underline">
            Your chats
          </Link>
        )}

        <div
          className={`h-2 w-2 flex-shrink-0 rounded-full ${connected ? "bg-green-500" : "bg-amber-500"}`}
          title={connected ? "Connected" : "Reconnecting..."}
        />
      </header>

      <div className="border-b bg-muted/20 px-4 py-3">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 rounded-xl border bg-background p-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Private conversation for {userName}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {conversationKind === "general_realtor" ? "General inquiry" : "Property-specific chat"} · Inquiry:{" "}
              {labelize(inquiryIntent)}
            </p>
            {(realtorEmail || realtorPhone) && (
              <p className="mt-1 text-xs text-muted-foreground">
                {realtorName || "Safiyya Khan"}
                {realtorEmail ? ` · ${realtorEmail}` : ""}
                {realtorPhone ? ` · ${realtorPhone}` : ""}
              </p>
            )}
          </div>
          <Badge variant="outline" className="self-start sm:self-auto">
            Resume-safe link enabled
          </Badge>
        </div>
      </div>

      {!connected && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          <div className="mx-auto flex max-w-3xl items-center gap-2">
            <WifiOff className="h-4 w-4" />
            Connection is unstable. You can keep typing, but sending will work best once we reconnect.
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 p-5 text-sm text-muted-foreground">
              Your conversation will appear here once Safiyya replies.
            </div>
          )}

          {messages.map((msg, i) => {
            const isUser = msg.role === "user"
            const showLabel = i === 0 || messages[i - 1].role !== msg.role

            return (
              <div key={msg.id} className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
                {!isUser && (
                  <div
                    className={`mb-1 flex h-7 w-7 flex-shrink-0 items-center justify-center self-end rounded-full bg-primary/10 ${showLabel ? "opacity-100" : "opacity-0"}`}
                  >
                    <Home className="h-3.5 w-3.5 text-primary" />
                  </div>
                )}

                <div className={`flex max-w-[75%] flex-col ${isUser ? "items-end" : "items-start"}`}>
                  {showLabel && (
                    <span className={`mb-1 text-xs text-muted-foreground ${isUser ? "mr-1" : "ml-1"}`}>
                      {isUser ? userName : realtorName || "Safiyya Khan"}
                    </span>
                  )}
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${isUser ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted text-foreground"}`}
                  >
                    {msg.content}
                  </div>
                  <span className={`mt-1 text-[10px] text-muted-foreground ${isUser ? "mr-1" : "ml-1"}`}>
                    {formatTime(msg.created_at)}
                  </span>
                </div>
              </div>
            )
          })}

          {sending && (
            <div className="flex justify-end">
              <div className="rounded-2xl rounded-br-sm bg-primary/15 px-4 py-3">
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
        <div className="mx-auto max-w-3xl">
          {sendError && (
            <p className="mb-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{sendError}</p>
          )}
          <div className="flex items-end gap-2">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message... (Enter to send)"
              rows={1}
              className="min-h-[42px] max-h-32 resize-none overflow-y-auto py-2.5 leading-relaxed"
              disabled={sending}
            />
            <Button
              size="icon"
              onClick={sendMessage}
              disabled={!input.trim() || sending || !connected}
              className="h-[42px] w-[42px] flex-shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-1.5 text-center text-[10px] text-muted-foreground">Shift+Enter for a new line</p>
        </div>
      </div>
    </div>
  )
}
