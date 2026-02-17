import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const limit = searchParams.get("limit") || "50"
    const offset = searchParams.get("offset") || "0"

    let query = `SELECT * FROM crm_leads`
    const params: any[] = []

    if (status) {
      query += ` WHERE status = $1`
      params.push(status)
      query += ` ORDER BY next_follow_up ASC LIMIT $2 OFFSET $3`
      params.push(limit, offset)
    } else {
      query += ` ORDER BY next_follow_up ASC LIMIT $1 OFFSET $2`
      params.push(limit, offset)
    }

    const leads = await sql(query, params)

    return Response.json({ leads, count: leads.length })
  } catch (error) {
    console.error("[v0] CRM leads API error:", error)
    return Response.json({ error: "Failed to fetch leads" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, status, propertyInterest, budget, source, notes } = body

    const result = await sql(
      `INSERT INTO crm_leads (name, email, phone, status, property_interest, budget, source, notes, last_contact, next_follow_up)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW() + INTERVAL '7 days')
       RETURNING *`,
      [name, email, phone, status, propertyInterest, budget, source, notes],
    )

    return Response.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Add lead error:", error)
    return Response.json({ error: "Failed to add lead" }, { status: 500 })
  }
}
