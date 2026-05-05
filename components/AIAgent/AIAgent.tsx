"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react"
import { ArrowUp, Phone, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type Message = {
  id: number
  role: "agent" | "user"
  content: string
}

const avatarUrl =
  "https://api.dicebear.com/7.x/bottts-neutral/svg?seed=Safiyya&backgroundColor=b6e3f4&eyes=eva&mouth=smile01"

const STORAGE_KEY = "aiagent-pos"
const BTN = 60
const EDGE = 16
const SNAP = BTN + EDGE

const GREETING =
  "Hi there! I'm Safiyya, your AI home advisor. Tell me what kind of place you're looking for and I'll help narrow it down."

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val))
}

function Avatar({ size, showOnline = false }: { size: number; showOnline?: boolean }) {
  return (
    <div className="relative shrink-0">
      <img
        src={avatarUrl}
        alt="Safiyya avatar"
        className="rounded-full object-cover ring-1 ring-black/5"
        style={{ width: size, height: size }}
        draggable={false}
      />
      {showOnline && (
        <span
          className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-emerald-500"
          style={{ width: size * 0.22, height: size * 0.22 }}
        />
      )}
    </div>
  )
}

export default function AIAgent() {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [pos, setPos] = useState({ x: -200, y: -200 })
  const [isSnapping, setIsSnapping] = useState(false)
  const [isDraggingState, setIsDraggingState] = useState(false)
  const [messages, setMessages] = useState<Message[]>([{ id: 1, role: "agent", content: GREETING }])
  const [isReplying, setIsReplying] = useState(false)

  const threadRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const didDrag = useRef(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const livePos = useRef({ x: -200, y: -200 })
  const pointerId = useRef<number | null>(null)

  const canSend = inputValue.trim().length > 0 && !isReplying

  useEffect(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const defaultPos = { x: vw - SNAP, y: clamp(vh - 160, EDGE, vh - SNAP) }

    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as { x: number; y: number }
        if (typeof parsed.x === "number" && typeof parsed.y === "number") {
          const safe = {
            x: clamp(parsed.x, EDGE, vw - SNAP),
            y: clamp(parsed.y, EDGE, vh - SNAP),
          }
          livePos.current = safe
          setPos(safe)
          return
        }
      }
    } catch {}

    livePos.current = defaultPos
    setPos(defaultPos)
  }, [])

  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      setPos((prev) => {
        const next = {
          x: clamp(prev.x, EDGE, vw - SNAP),
          y: clamp(prev.y, EDGE, vh - SNAP),
        }
        livePos.current = next
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        return next
      })
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, isOpen])

  const handleSend = async () => {
    const text = inputValue.trim()
    if (!text || isReplying) return

    const userMsg: Message = { id: messages.length + 1, role: "user", content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    setInputValue("")
    setIsReplying(true)

    try {
      const apiMessages = next.map((message) => ({
        role: message.role === "agent" ? "assistant" : "user",
        content: message.content,
      }))
      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      })
      const data = await res.json()
      const reply = data.reply ?? "Sorry, I couldn't get a response. Please try again."
      setMessages((prev) => [...prev, { id: prev.length + 1, role: "agent", content: reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: prev.length + 1, role: "agent", content: "Sorry, I'm having trouble connecting right now. Please try again." },
      ])
    } finally {
      setIsReplying(false)
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return
    isDragging.current = true
    didDrag.current = false
    pointerId.current = e.pointerId
    dragOffset.current = {
      x: e.clientX - livePos.current.x,
      y: e.clientY - livePos.current.y,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsSnapping(false)
    setIsDraggingState(true)
    e.preventDefault()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging.current || pointerId.current !== e.pointerId) return
    didDrag.current = true
    const vw = window.innerWidth
    const vh = window.innerHeight
    const next = {
      x: clamp(e.clientX - dragOffset.current.x, EDGE, vw - SNAP),
      y: clamp(e.clientY - dragOffset.current.y, EDGE, vh - SNAP),
    }
    livePos.current = next
    const btn = e.currentTarget.parentElement as HTMLElement
    if (btn) {
      btn.style.left = `${next.x}px`
      btn.style.top = `${next.y}px`
    }
  }

  const snapToEdge = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging.current || pointerId.current !== e.pointerId) return
    isDragging.current = false
    pointerId.current = null
    e.currentTarget.releasePointerCapture(e.pointerId)
    setIsDraggingState(false)

    if (didDrag.current) {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const snappedX = livePos.current.x < vw / 2 ? EDGE : vw - SNAP
      const final = { x: snappedX, y: clamp(livePos.current.y, EDGE, vh - SNAP) }
      livePos.current = final
      setIsSnapping(true)
      setPos(final)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(final))
    } else {
      setIsOpen((open) => !open)
    }
  }

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200
  const isLeftSide = pos.x < vw / 2
  const panelTop = Math.max(EDGE, pos.y - 560 + BTN)

  return (
    <>
      <div
        className="fixed z-50"
        style={{
          left: pos.x,
          top: pos.y,
          width: BTN,
          height: BTN,
          transition: isSnapping
            ? "left 220ms cubic-bezier(0.34,1.56,0.64,1), top 220ms cubic-bezier(0.34,1.56,0.64,1)"
            : "none",
        }}
        onTransitionEnd={() => setIsSnapping(false)}
      >
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={snapToEdge}
          onPointerCancel={snapToEdge}
          aria-label={isOpen ? "Close assistant" : "Open assistant"}
          style={{
            cursor: isDraggingState ? "grabbing" : "grab",
            touchAction: "none",
            transform: isDraggingState ? "scale(1.08)" : "scale(1)",
            opacity: isDraggingState ? 0.9 : 1,
            transition: isDraggingState ? "none" : "transform 200ms, opacity 200ms",
            display: "block",
            borderRadius: "50%",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <Avatar size={BTN} showOnline />
        </button>
      </div>

      <div
        className={cn(
          "fixed z-50 w-[min(380px,calc(100vw-1.5rem))] overflow-hidden rounded-[28px] border border-black/10 bg-white shadow-[0_28px_90px_rgba(15,23,42,0.22)] transition-all duration-300 ease-out",
          isLeftSide ? "origin-bottom-left" : "origin-bottom-right",
          isOpen ? "translate-y-0 scale-100 opacity-100 pointer-events-auto" : "translate-y-4 scale-95 opacity-0 pointer-events-none",
        )}
        style={{
          top: panelTop,
          ...(isLeftSide ? { left: pos.x + BTN + 10 } : { right: vw - pos.x + 10, left: "auto" }),
        }}
      >
        <div className="border-b border-black/5 bg-[linear-gradient(180deg,#fff7ed_0%,#ffffff_55%)] px-4 py-3">
          <div className="flex items-start gap-3">
            <Avatar size={42} showOnline />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-black">Safiyya</p>
                <span className="rounded-full bg-black px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white">
                  AI
                </span>
              </div>
              <p className="mt-0.5 text-xs text-gray-500">Home advisor · replies in seconds</p>
              <div className="mt-2 flex items-center gap-2 text-[11px] text-gray-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2 py-1">
                  <Sparkles className="size-3" />
                  Buying, renting, comparing
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2 py-1">
                  <Phone className="size-3" />
                  Realtor-ready guidance
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-black"
              aria-label="Close assistant"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex h-[500px] flex-col bg-[#fafafa]">
          <div ref={threadRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div className="text-center text-[11px] font-medium uppercase tracking-[0.24em] text-gray-400">Today</div>

            {messages.map((msg, index) => {
              const isUser = msg.role === "user"
              const showAvatar = !isUser && (index === 0 || messages[index - 1].role !== "agent")
              return (
                <div key={msg.id} className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}>
                  {!isUser && (
                    <div className={cn("self-end", showAvatar ? "opacity-100" : "opacity-0")}>
                      <Avatar size={24} />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[82%] rounded-[22px] px-4 py-3 text-sm leading-relaxed shadow-sm",
                      isUser
                        ? "rounded-br-md bg-gradient-to-br from-[#1d4ed8] to-[#2563eb] text-white"
                        : "rounded-bl-md border border-black/5 bg-white text-gray-900",
                    )}
                  >
                    {msg.content}
                  </div>
                </div>
              )
            })}

            {isReplying && (
              <div className="flex items-end gap-2">
                <Avatar size={24} />
                <div className="rounded-[22px] rounded-bl-md border border-black/5 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-1">
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        className="size-2 animate-bounce rounded-full bg-gray-400"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-black/5 bg-white px-3 py-3">
            <form
              className="rounded-[22px] border border-black/10 bg-[#f8fafc] p-2 shadow-sm"
              onSubmit={(e) => {
                e.preventDefault()
                void handleSend()
              }}
            >
              <div className="mb-2 flex items-center gap-2 px-2 pt-1 text-[11px] text-gray-500">
                <span className="rounded-full bg-white px-2 py-0.5">Ask about tours</span>
                <span className="rounded-full bg-white px-2 py-0.5">Compare neighborhoods</span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Message Safiyya..."
                  disabled={isReplying}
                  className="h-11 rounded-full border-0 bg-white px-4 shadow-none focus-visible:ring-1 focus-visible:ring-black/10"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!canSend}
                  className="size-11 shrink-0 rounded-full bg-black text-white hover:bg-black/90"
                  aria-label="Send message"
                >
                  <ArrowUp className="size-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
