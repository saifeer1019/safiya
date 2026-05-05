import { NextRequest, NextResponse } from "next/server"
import { createCustomerHistoryToken } from "@/lib/chat-access"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const email = String(body.email ?? "").trim().toLowerCase()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const historyToken = createCustomerHistoryToken(email)
    return NextResponse.json({
      historyToken,
      historyUrl: `/chat?historyToken=${encodeURIComponent(historyToken)}`,
    })
  } catch (err) {
    console.error("POST /api/chat/customer/history-link:", err)
    return NextResponse.json({ error: "Could not create history link" }, { status: 500 })
  }
}
