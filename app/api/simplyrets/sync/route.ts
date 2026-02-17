import { neon } from "@neondatabase/serverless"
import { getSimplyRetsListings } from "@/lib/simplyrets-client"

const sql = neon(process.env.DATABASE_URL || "")

export async function POST(request: Request) {
  try {
    console.log("[v0] Starting SimplyRets sync...")

    const simplyretsListings = await getSimplyRetsListings({ limit: 100 })

    if (!simplyretsListings || simplyretsListings.length === 0) {
      return Response.json({ message: "No listings to sync", synced: 0 })
    }

    let syncedCount = 0

    for (const listing of simplyretsListings) {
      try {
        await sql(
          `INSERT INTO listings (mls_id, title, price, location, latitude, longitude, beds, baths, sqft, property_type, description, image_url, status, list_date, simplyrets_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
           ON CONFLICT (mls_id) DO UPDATE SET
             price = $3,
             latitude = $5,
             longitude = $6,
             beds = $7,
             baths = $8,
             status = $13,
             synced_at = NOW()`,
          [
            listing.mls || listing.id,
            listing.description || "Property Listing",
            listing.price,
            listing.address?.full || "Unknown Location",
            listing.lat,
            listing.lon,
            listing.beds,
            listing.baths,
            listing.sqft,
            listing.type,
            listing.description,
            listing.photos?.[0] || "/placeholder.svg",
            listing.status || "Active",
            listing.listDate,
            listing.id,
          ],
        )
        syncedCount++
      } catch (error) {
        console.error("[v0] Error syncing listing:", error)
      }
    }

    console.log(`[v0] Synced ${syncedCount} listings`)
    return Response.json({ message: "Sync complete", synced: syncedCount })
  } catch (error) {
    console.error("[v0] SimplyRets sync error:", error)
    return Response.json({ error: "Sync failed" }, { status: 500 })
  }
}
