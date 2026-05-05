import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { claimChatsForCustomer } from "@/lib/customer-chat-claim"
import { createCustomerSessionToken, hashPassword } from "@/lib/customer-auth"
import { createCustomerAccount, getCustomerByEmail, normalizeEmail } from "@/lib/customer-db"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = String(body.name ?? "").trim()
    const email = normalizeEmail(String(body.email ?? ""))
    const password = String(body.password ?? "")

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })
    }
    if (getCustomerByEmail(email)) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 })
    }

    const customer = createCustomerAccount({
      name,
      email,
      passwordHash: hashPassword(password),
    })
    if (!customer) {
      return NextResponse.json({ error: "Could not create account" }, { status: 500 })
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
    console.error("POST /api/auth/signup:", error)
    return NextResponse.json({ error: "Could not create account" }, { status: 500 })
  }
}
