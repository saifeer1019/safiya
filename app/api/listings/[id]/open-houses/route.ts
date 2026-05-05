import { getSql } from "@/lib/db"

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sql = getSql()
    const { id } = await params
    const rows = await sql`
      SELECT * FROM open_houses
      WHERE listing_id = ${id} AND date >= CURRENT_DATE
      ORDER BY date ASC, start_time ASC
    `
    return Response.json({ openHouses: rows })
  } catch (error) {
    console.error("[open-houses] GET error:", error)
    return Response.json({ error: "Failed to fetch open houses" }, { status: 500 })
  }
}
