import { getSql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sql = getSql()
    const { id } = await params

    const result = await sql(`SELECT * FROM crm_leads WHERE id = $1`, [id])

    if (result.length === 0) {
      return Response.json({ error: "Lead not found" }, { status: 404 })
    }

    return Response.json(result[0])
  } catch (error) {
    console.error("[v0] Get lead error:", error)
    return Response.json({ error: "Failed to fetch lead" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sql = getSql()
    const { id } = await params
    const body = await request.json()

    const result = await sql(
      `UPDATE crm_leads SET name = $1, email = $2, phone = $3, status = $4, property_interest = $5, budget = $6, notes = $7, next_follow_up = $8, updated_at = NOW() WHERE id = $9 RETURNING *`,
      [
        body.name,
        body.email,
        body.phone,
        body.status,
        body.propertyInterest,
        body.budget,
        body.notes,
        body.nextFollowUp,
        id,
      ],
    )

    return Response.json(result[0])
  } catch (error) {
    console.error("[v0] Update lead error:", error)
    return Response.json({ error: "Failed to update lead" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sql = getSql()
    const { id } = await params

    await sql(`DELETE FROM crm_leads WHERE id = $1`, [id])

    return Response.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete lead error:", error)
    return Response.json({ error: "Failed to delete lead" }, { status: 500 })
  }
}
