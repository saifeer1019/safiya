import { NextRequest, NextResponse } from "next/server"
import { getCustomerHistoryEmail } from "@/lib/chat-access"
import { getAuthenticatedCustomer } from "@/lib/customer-server-auth"
import { readJsonFromUpstream } from "@/lib/http"

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function GET(req: NextRequest) {
  try {
    const authenticatedCustomer = await getAuthenticatedCustomer()
    const historyToken =
      req.nextUrl.searchParams.get("historyToken") ?? req.headers.get("x-customer-history-token") ?? undefined
    const email = authenticatedCustomer?.email ?? getCustomerHistoryEmail(historyToken)

    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const upstream = new URL(`${DJANGO}/api/chat/customer/sessions/`)
    upstream.searchParams.set("email", email)
    if (authenticatedCustomer) {
      upstream.searchParams.set("customer_account_id", String(authenticatedCustomer.id))
    }

    const res = await fetch(upstream.toString(), { cache: "no-store" })
    const data = await readJsonFromUpstream(res)
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error("GET /api/chat/customer/sessions:", err)
    return NextResponse.json({ error: "Could not reach backend" }, { status: 502 })
  }
}
