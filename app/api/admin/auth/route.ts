import { createAdminToken, verifyAdminToken } from "@/lib/admin-auth"
import { cookies } from "next/headers"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get("admin_session")?.value
  return Response.json({ authenticated: verifyAdminToken(token) })
}

export async function POST(request: Request) {
  const body = await request.json()
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    return Response.json({ error: "Server misconfigured" }, { status: 500 })
  }
  if (body.password !== adminPassword) {
    return Response.json({ error: "Invalid password" }, { status: 401 })
  }
  const token = createAdminToken()
  const cookieStore = await cookies()
  cookieStore.set("admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60,
    path: "/",
  })
  return Response.json({ success: true })
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete("admin_session")
  return Response.json({ success: true })
}
