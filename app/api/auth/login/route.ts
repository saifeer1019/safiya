import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { claimChatsForCustomer } from "@/lib/customer-chat-claim"
import { createCustomerSessionToken, verifyPassword } from "@/lib/customer-auth"
import { getCustomerByEmail, normalizeEmail } from "@/lib/customer-db"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const email = normalizeEmail(String(body.email ?? ""))
    const password = String(body.password ?? "")

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const customer = getCustomerByEmail(email)
    if (!customer || !verifyPassword(password, customer.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    await claimChatsForCustomer(customer.id, customer.email)

    const token = createCustomerSessionToken(customer.id, customer.email)
    const cookieStore = await cookies()
    cookieStore.set("customer_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    })

    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
      },
    })
  } catch (error) {
    console.error("POST /api/auth/login:", error)
    return NextResponse.json({ error: "Could not log in" }, { status: 500 })
  }
}
