import { readFileSync } from "fs"
import { createServer } from "http"
import { dirname, join } from "path"
import { parse } from "url"
import { fileURLToPath } from "url"
import next from "next"
import { Server as SocketIOServer } from "socket.io"
import { verifyChatAccessToken } from "@/lib/chat-access"

const __dirname = dirname(fileURLToPath(import.meta.url))

try {
  const envContent = readFileSync(join(__dirname, ".env.local"), "utf-8")
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eqIdx = trimmed.indexOf("=")
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const value = trimmed.slice(eqIdx + 1).trim()
    if (!process.env[key]) process.env[key] = value
  }
} catch {}

const dev = process.env.NODE_ENV !== "production"
const hostname = "localhost"
const port = parseInt(process.env.PORT ?? "3000", 10)
const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
const AUTO_REPLY =
  "The realtor will reply as soon as possible. Please wait a little while and we will get back to you here."

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true)
    handle(req, res, parsedUrl)
  })

  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" },
  })

  io.on("connection", (socket) => {
    // User or agent joins a specific chat session room
    socket.on("join-session", (payload: string | { sessionId: string; role?: "user" | "agent"; token?: string }) => {
      const sessionId = typeof payload === "string" ? payload : payload.sessionId
      const role = typeof payload === "string" ? "agent" : payload.role ?? "agent"
      const token = typeof payload === "string" ? undefined : payload.token

      if (role === "user" && !verifyChatAccessToken(token, sessionId)) {
        socket.emit("message-error", { error: "Unauthorized session access" })
        return
      }

      socket.join(`session:${sessionId}`)
    })

    // Realtor joins the hub to get live notifications for all sessions
    socket.on("join-hub", () => {
      socket.join("hub")
    })

    // Either side sends a message
    socket.on(
      "send-message",
      async (data: { sessionId: string; role: "user" | "agent"; content: string; token?: string }) => {
        const { sessionId, role, content, token } = data
        if (role === "user" && !verifyChatAccessToken(token, sessionId)) {
          socket.emit("message-error", { error: "Unauthorized session access" })
          return
        }

        try {
          const res = await fetch(`${DJANGO}/api/chat/sessions/${sessionId}/messages/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content, role }),
          })
          if (!res.ok) throw new Error(`Django returned ${res.status}`)
          const message = await res.json()

          // Deliver to everyone in the session room (both user and agent tabs)
          io.to(`session:${sessionId}`).emit("new-message", message)

          // Notify the realtor hub so the session list shows a live badge
          io.to("hub").emit("session-update", { sessionId, message })

          if (role === "user") {
            setTimeout(async () => {
              try {
                const autoRes = await fetch(`${DJANGO}/api/chat/sessions/${sessionId}/messages/`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ content: AUTO_REPLY, role: "agent" }),
                })
                if (!autoRes.ok) return
                const autoMessage = await autoRes.json()
                io.to(`session:${sessionId}`).emit("new-message", autoMessage)
                io.to("hub").emit("session-update", { sessionId, message: autoMessage })
              } catch {}
            }, 800)
          }
        } catch (err) {
          socket.emit("message-error", { error: "Failed to send message" })
        }
      }
    )
  })

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})
