import { NextRequest, NextResponse } from "next/server"
import { getCustomerHistoryEmail, verifyChatAccessToken } from "@/lib/chat-access"
import { getAuthenticatedCustomer } from "@/lib/customer-server-auth"
import { readJsonFromUpstream } from "@/lib/http"
import { isAdminAuthenticated } from "@/lib/server-auth"

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

type UpstreamSession = {
  user_email?: string
  customer_account_id?: number | null
}

async function fetchSession(sessionId: string) {
  const res = await fetch(`${DJANGO}/api/chat/sessions/${sessionId}/`, { cache: "no-store" })
  if (!res.ok) return { res, data: null as UpstreamSession | null }
  const data = (await readJsonFromUpstream(res)) as UpstreamSession
  return { res, data }
}

async function hasAccess(req: NextRequest, sessionId: string) {
  if (await isAdminAuthenticated()) return true

  const token = req.nextUrl.searchParams.get("token") ?? req.headers.get("x-chat-token") ?? undefined
  if (verifyChatAccessToken(token, sessionId)) return true

  const { data } = await fetchSession(sessionId)
  if (!data) return false

  const authenticatedCustomer = await getAuthenticatedCustomer()
  if (authenticatedCustomer) {
    const matchesAccountId =
      typeof data.customer_account_id === "number" && data.customer_account_id === authenticatedCustomer.id
    const matchesEmail = String(data.user_email ?? "").trim().toLowerCase() === authenticatedCustomer.email
    if (matchesAccountId || matchesEmail) return true
  }

  const historyToken =
    req.nextUrl.searchParams.get("historyToken") ?? req.headers.get("x-customer-history-token") ?? undefined
  const email = getCustomerHistoryEmail(historyToken)
  if (!email) return false

  return String(data.user_email ?? "").trim().toLowerCase() === email
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const { sessionId } = await params
    if (!(await hasAccess(req, sessionId))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const res = await fetch(`${DJANGO}/api/chat/sessions/${sessionId}/`, { cache: "no-store" })
    const data = await readJsonFromUpstream(res)
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error("GET /api/chat/sessions/[sessionId]:", err)
    return NextResponse.json({ error: "Could not reach backend" }, { status: 502 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { sessionId } = await params
    const body = await req.json()
    const res = await fetch(`${DJANGO}/api/chat/sessions/${sessionId}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const data = await readJsonFromUpstream(res)
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error("PATCH /api/chat/sessions/[sessionId]:", err)
    return NextResponse.json({ error: "Could not reach backend" }, { status: 502 })
  }
}
