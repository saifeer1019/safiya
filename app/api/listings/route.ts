import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get("limit") || "10"
    const offset = searchParams.get("offset") || "0"
    const status = searchParams.get("status") || "Active"

    const listings = await sql(`SELECT * FROM listings WHERE status = $1 LIMIT $2 OFFSET $3`, [status, limit, offset])

    return Response.json({ listings, count: listings.length })
  } catch (error) {
    console.error("[v0] Listings API error:", error)
    return Response.json({ error: "Failed to fetch listings" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      title,
      price,
      location,
      latitude,
      longitude,
      beds,
      baths,
      sqft,
      propertyType,
      description,
      imageUrl,
      status,
      mlsId,
    } = body

    const result = await sql(
      `INSERT INTO listings (title, price, location, latitude, longitude, beds, baths, sqft, property_type, description, image_url, status, mls_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        title,
        price,
        location,
        latitude,
        longitude,
        beds,
        baths,
        sqft,
        propertyType,
        description,
        imageUrl,
        status,
        mlsId,
      ],
    )

    return Response.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Add listing error:", error)
    return Response.json({ error: "Failed to add listing" }, { status: 500 })
  }
}
