import { readJsonFromUpstream } from "@/lib/http"
import { isAdminAuthenticated } from "@/lib/server-auth"

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const upstream = new URL(`${DJANGO}/api/crm/leads/`)
    for (const [key, value] of searchParams.entries()) {
      upstream.searchParams.set(key, value)
    }

    const res = await fetch(upstream.toString(), { cache: "no-store" })
    const data = await readJsonFromUpstream(res)
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("[v0] CRM leads API error:", error)
    return Response.json({ error: "Failed to fetch leads" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const res = await fetch(`${DJANGO}/api/crm/leads/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const data = await readJsonFromUpstream(res)
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("[v0] Add lead error:", error)
    return Response.json({ error: "Failed to add lead" }, { status: 500 })
  }
}
