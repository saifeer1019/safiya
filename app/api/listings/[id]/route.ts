import { getSql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sql = getSql()
    const { id } = await params

    const result = await sql`SELECT * FROM listings WHERE id = ${id}`

    if (result.length === 0) {
      return Response.json({ error: "Listing not found" }, { status: 404 })
    }

    const listing = result[0]
    const formattedListing = {
      id: listing.id,
      mlsId: listing.mls_id,
      title: listing.title,
      price: listing.price,
      listPrice: listing.price,
      address: listing.address || listing.location?.split(",")[0],
      city: listing.city,
      state: listing.state,
      postalCode: listing.postal_code,
      location: listing.location,
      description: listing.description,
      publicRemarks: listing.description,
      latitude: listing.latitude,
      longitude: listing.longitude,
      geo: {
        lat: listing.latitude,
        lon: listing.longitude,
      },
      property: {
        bedrooms: listing.beds,
        bathsFull: listing.baths,
        area: listing.sqft,
        yearBuilt: listing.year_built,
        lotArea: listing.lot_area,
        propertyType: listing.property_type,
      },
      photos: listing.photos_json ? JSON.parse(listing.photos_json) : [],
      photos_array: listing.photos_array || [listing.image_url],
      image_url: listing.image_url,
      agent: listing.agent_json ? JSON.parse(listing.agent_json) : null,
      office: listing.office_json ? JSON.parse(listing.office_json) : null,
      mls: {
        status: listing.status,
        statusChangeDate: listing.status_change_date,
      },
      listDate: listing.list_date,
      soldDate: listing.sold_date,
      soldPrice: listing.sold_price,
      daysOnMarket: listing.days_on_market,
      tax: listing.tax_annual_amount ? { taxAnnualAmount: listing.tax_annual_amount, taxYear: listing.tax_year } : null,
    }

    return Response.json(formattedListing)
  } catch (error) {
    console.error("[v0] Get listing error:", error)
    return Response.json({ error: "Failed to fetch listing" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sql = getSql()
    const { id } = await params
    const body = await request.json()

    const result =
      await sql`UPDATE listings SET title = ${body.title}, price = ${body.price}, status = ${body.status}, updated_at = NOW() WHERE id = ${id} RETURNING *`

    return Response.json(result[0])
  } catch (error) {
    console.error("[v0] Update listing error:", error)
    return Response.json({ error: "Failed to update listing" }, { status: 500 })
  }
}
