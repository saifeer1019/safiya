import { NextRequest, NextResponse } from "next/server"
import { createChatAccessToken, createCustomerHistoryToken } from "@/lib/chat-access"
import { getAuthenticatedCustomer } from "@/lib/customer-server-auth"
import { readJsonFromUpstream } from "@/lib/http"
import { isAdminAuthenticated } from "@/lib/server-auth"

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const res = await fetch(`${DJANGO}/api/chat/sessions/`, { cache: "no-store" })
    const data = await readJsonFromUpstream(res)
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error("GET /api/chat/sessions:", err)
    return NextResponse.json({ error: "Could not reach backend" }, { status: 502 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const authenticatedCustomer = await getAuthenticatedCustomer()
    const email = String(authenticatedCustomer?.email ?? body.email ?? "").trim().toLowerCase()
    const inquiryIntent = String(body.inquiryIntent ?? "general").trim()
    const name = String(authenticatedCustomer?.name ?? body.name ?? "").trim()

    const res = await fetch(`${DJANGO}/api/chat/sessions/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        name,
        email,
        customerAccountId: authenticatedCustomer?.id ?? null,
        source: body.source ?? "chat_inquiry",
        inquiryIntent,
        preferredContactMethod: "email",
      }),
    })
    const data = await readJsonFromUpstream(res)
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }

    const sessionId = data.sessionId as string
    const resumeToken = createChatAccessToken(sessionId)
    const historyToken = createCustomerHistoryToken(email)

    return NextResponse.json(
      {
        ...data,
        resumeToken,
        historyToken,
        historyUrl: `/chat?historyToken=${encodeURIComponent(historyToken)}`,
        chatUrl: `/chat/${sessionId}?token=${encodeURIComponent(resumeToken)}&historyToken=${encodeURIComponent(historyToken)}`,
      },
      { status: res.status },
    )
  } catch (err) {
    console.error("POST /api/chat/sessions:", err)
    return NextResponse.json({ error: "Could not reach backend" }, { status: 502 })
  }
}
