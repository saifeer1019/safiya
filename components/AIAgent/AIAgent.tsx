"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUp, X } from "lucide-react"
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
const BTN = 60       // button size px
const EDGE = 16      // min distance from edge
const SNAP = BTN + EDGE  // snapped x = EDGE or viewportW - SNAP

const agentSteps = [
  "Hi there! 👋 I'm Safiyya, your AI home advisor. I'll help you find the perfect home in just a few quick questions. Let's start — what's your budget range?",
  "Great! And which area or neighborhood are you interested in? Downtown, suburbs, waterfront, something else?",
  "Love it! How many bedrooms are you looking for?",
  "Almost done! Any must-haves? Think: garage, big yard, home office, pool, school district...",
  "You're all set! 🎯 Based on what you've told me, I've found some great matches for you.",
]

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val))
}

function Avatar({ size, showOnline = false }: { size: number; showOnline?: boolean }) {
  return (
    <div className="relative shrink-0">
      <img
        src={avatarUrl}
        alt="Safiyya avatar"
        className="rounded-full object-cover"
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
  const [pos, setPos] = useState({ x: -200, y: -200 }) // off-screen until hydrated
  const [isSnapping, setIsSnapping] = useState(false)
  const [isDraggingState, setIsDraggingState] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "agent", content: agentSteps[0] },
  ])
  const [currentStep, setCurrentStep] = useState(0)
  const [isReplying, setIsReplying] = useState(false)

  const threadRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const didDrag = useRef(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const livePos = useRef({ x: -200, y: -200 }) // always in sync, no render lag
  const pointerId = useRef<number | null>(null)

  const isComplete = currentStep >= agentSteps.length - 1
  const canSend = inputValue.trim().length > 0 && !isReplying && !isComplete

  // ── Init position ──────────────────────────────────────────────
  useEffect(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const defaultPos = { x: vw - SNAP, y: clamp(vh - 160, EDGE, vh - SNAP) }

    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const p = JSON.parse(saved) as { x: number; y: number }
        if (typeof p.x === "number" && typeof p.y === "number") {
          const safe = {
            x: clamp(p.x, EDGE, vw - SNAP),
            y: clamp(p.y, EDGE, vh - SNAP),
          }
          livePos.current = safe
          setPos(safe)
          return
        }
      }
    } catch { /* ignore */ }

    livePos.current = defaultPos
    setPos(defaultPos)
  }, [])

  // ── Resize ─────────────────────────────────────────────────────
  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      setPos(prev => {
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

  // ── Auto-scroll chat ───────────────────────────────────────────
  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, isOpen])

  // ── Agent reply timer ──────────────────────────────────────────
  useEffect(() => {
    if (!isReplying) return
    const t = setTimeout(() => {
      setMessages(prev => [
        ...prev,
        { id: prev.length + 1, role: "agent", content: agentSteps[currentStep + 1] },
      ])
      setCurrentStep(s => s + 1)
      setIsReplying(false)
    }, 800)
    return () => clearTimeout(t)
  }, [currentStep, isReplying])

  // ── Send message ───────────────────────────────────────────────
  const handleSend = () => {
    const text = inputValue.trim()
    if (!text || isReplying || isComplete) return
    setMessages(prev => [...prev, { id: prev.length + 1, role: "user", content: text }])
    setInputValue("")
    setIsReplying(true)
  }

  // ── Drag handlers ──────────────────────────────────────────────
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
    // Direct DOM mutation for zero-lag dragging
    const btn = e.currentTarget.parentElement as HTMLElement
    if (btn) {
      btn.style.left = next.x + "px"
      btn.style.top = next.y + "px"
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
      setIsOpen(o => !o)
    }
  }

  // ── Panel position ─────────────────────────────────────────────
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200
  const isLeftSide = pos.x < vw / 2
  const panelTop = Math.max(EDGE, pos.y - 500 + BTN)

  return (
    <>
      {/* ── Floating button ── */}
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
            transform: isDraggingState ? "scale(1.1)" : "scale(1)",
            opacity: isDraggingState ? 0.85 : 1,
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

      {/* ── Chat panel — completely separate from button ── */}
      <div
        className={cn(
          "fixed z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-3xl bg-white shadow-xl transition-all duration-300 ease-out",
          isLeftSide ? "origin-bottom-left" : "origin-bottom-right",
          isOpen
            ? "translate-y-0 scale-100 opacity-100 pointer-events-auto"
            : "translate-y-4 scale-95 opacity-0 pointer-events-none",
        )}
        style={{
          top: panelTop,
          ...(isLeftSide
            ? { left: pos.x + BTN + 8 }
            : { right: vw - pos.x + 8, left: "auto" }),
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-black/10 px-4 py-3">
          <Avatar size={40} showOnline />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-black">Safiyya</p>
              <span className="size-2 rounded-full bg-emerald-500" />
            </div>
            <p className="text-xs text-gray-500">AI Home Advisor</p>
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

        {/* Messages */}
        <div className="flex h-[420px] flex-col">
          <div
            ref={threadRef}
            className="flex-1 space-y-4 overflow-y-auto bg-white px-4 py-4"
          >
            {messages.map((msg, i) => {
              const showCta = msg.role === "agent" && i === messages.length - 1 && isComplete
              return (
                <div
                  key={msg.id}
                  className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div className={cn("flex max-w-[85%] items-end gap-2", msg.role === "user" ? "flex-row-reverse" : "")}>
                    {msg.role === "agent" && <Avatar size={28} />}
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "rounded-tr-none bg-black text-white"
                          : "rounded-tl-none bg-gray-100 text-gray-800",
                      )}
                    >
                      <p>{msg.content}</p>
                      {showCta && (
                        <Button asChild className="mt-3 w-full rounded-full bg-black text-white hover:bg-black/90">
                          <Link href="/listings">View Matching Listings →</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {isReplying && (
              <div className="flex justify-start">
                <div className="flex items-end gap-2">
                  <Avatar size={28} />
                  <div className="rounded-2xl rounded-tl-none bg-gray-100 px-4 py-3">
                    <div className="flex items-center gap-1">
                      {[0, 150, 300].map(delay => (
                        <span
                          key={delay}
                          className="size-2 rounded-full bg-gray-400 animate-bounce"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-black/10 bg-white p-3">
            <form
              className="flex items-center gap-2"
              onSubmit={e => { e.preventDefault(); handleSend() }}
            >
              <Input
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder={isComplete ? "Chat complete" : "Type a message..."}
                disabled={isReplying || isComplete}
                className="h-11 rounded-full border-gray-200 bg-white px-4 shadow-none focus-visible:ring-black/10"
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
            </form>
          </div>
        </div>
      </div>
    </>
  )
}