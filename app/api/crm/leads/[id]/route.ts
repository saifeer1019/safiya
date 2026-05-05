import { readJsonFromUpstream } from "@/lib/http"
import { isAdminAuthenticated } from "@/lib/server-auth"

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params
    const res = await fetch(`${DJANGO}/api/crm/leads/${id}/`, { cache: "no-store" })
    const data = await readJsonFromUpstream(res)
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("[v0] Get lead error:", error)
    return Response.json({ error: "Failed to fetch lead" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const res = await fetch(`${DJANGO}/api/crm/leads/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const data = await readJsonFromUpstream(res)
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("[v0] Update lead error:", error)
    return Response.json({ error: "Failed to update lead" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params
    const res = await fetch(`${DJANGO}/api/crm/leads/${id}/`, {
      method: "DELETE",
    })
    const data = await readJsonFromUpstream(res)
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("[v0] Delete lead error:", error)
    return Response.json({ error: "Failed to delete lead" }, { status: 500 })
  }
}
