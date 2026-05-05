import { getSql } from "@/lib/db"
import { verifyAdminToken } from "@/lib/admin-auth"
import { cookies } from "next/headers"

async function checkAuth() {
  const cookieStore = await cookies()
  const token = cookieStore.get("admin_session")?.value
  return verifyAdminToken(token)
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await checkAuth())) return Response.json({ error: "Unauthorized" }, { status: 401 })
  const sql = getSql()
  const { id } = await params
  const rows = await sql`SELECT * FROM open_houses WHERE listing_id = ${id} ORDER BY date ASC, start_time ASC`
  return Response.json({ openHouses: rows })
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await checkAuth())) return Response.json({ error: "Unauthorized" }, { status: 401 })
  const sql = getSql()
  const { id } = await params
  const { date, start_time, end_time, notes } = await req.json()
  const [row] = await sql`
    INSERT INTO open_houses (listing_id, date, start_time, end_time, notes)
    VALUES (${id}, ${date}, ${start_time}, ${end_time}, ${notes || null})
    RETURNING *
  `
  return Response.json(row, { status: 201 })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await checkAuth())) return Response.json({ error: "Unauthorized" }, { status: 401 })
  const sql = getSql()
  const { searchParams } = new URL(req.url)
  const ohId = searchParams.get("ohId")
  if (!ohId) return Response.json({ error: "ohId required" }, { status: 400 })
  await sql`DELETE FROM open_houses WHERE id = ${ohId}`
  return Response.json({ success: true })
}
