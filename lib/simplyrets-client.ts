/**
 * SimplyRets API Client
 * Handles communication with SimplyRets API for MLS listing data
 * Documentation: https://simplyrets.com/docs
 */

const SIMPLYRETS_API_URL = "https://api.simplyrets.com/properties"

interface SimplyRetsProperty {
  id: string
  mls: string
  address: {
    full: string
    street: string
    city: string
    state: string
    zip: string
  }
  price: number
  beds: number
  baths: number
  sqft: number
  lat: number
  lon: number
  type: string
  status: string
  listDate: string
  
  listPrice: number
  photos: string[]
  description: string
}

export async function getSimplyRetsListings(params?: {
  limit?: number
  offset?: number
  status?: string
  minPrice?: number
  maxPrice?: number
  beds?: number
  baths?: number
}) {
  try {
    const apiKey = process.env.SIMPLYRETS_API_KEY
    if (!apiKey) {
      console.warn("[v0] SimplyRets API key not configured. Using mock data.")
      return getMockListings()
    }

    const queryParams = new URLSearchParams()
    queryParams.append("limit", String(params?.limit || 100))
    queryParams.append("offset", String(params?.offset || 0))

    if (params?.status) queryParams.append("status", params.status)
    if (params?.minPrice) queryParams.append("minPrice", String(params.minPrice))
    if (params?.maxPrice) queryParams.append("maxPrice", String(params.maxPrice))
    if (params?.beds) queryParams.append("beds", String(params.beds))
    if (params?.baths) queryParams.append("baths", String(params.baths))

    const response = await fetch(`${SIMPLYRETS_API_URL}?${queryParams}`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiKey}:''`).toString("base64")}`,
        Accept: "application/json",
      },
      cache: "no-store",
    })

    if (!response.ok) {
      console.error("[v0] SimplyRets API error:", response.status)
      return getMockListings()
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error("[v0] SimplyRets API error:", error)
    return getMockListings()
  }
}

export async function getSimplyRetsPropertyById(id: string) {
  try {
    const apiKey = process.env.SIMPLYRETS_API_KEY
    if (!apiKey) return null

    const response = await fetch(`${SIMPLYRETS_API_URL}/${id}`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiKey}:''`).toString("base64")}`,
        Accept: "application/json",
      },
      cache: "no-store",
    })

    if (!response.ok) return null

    return await response.json()
  } catch (error) {
    console.error("[v0] SimplyRets get property error:", error)
    return null
  }
}

function getMockListings() {
  return [
    {
      id: "1",
      mls: "MLS001",
      address: { full: "Downtown, NY", street: "100 Main St", city: "New York", state: "NY", zip: "10001" },
      price: 2850000,
      beds: 3,
      baths: 2,
      sqft: 3200,
      lat: 40.758,
      lon: -73.9855,
      type: "Condo",
      status: "Active",
      listDate: "2025-02-15",
      listPrice: 2850000,
      photos: ["/modern-downtown-penthouse-luxury-apartment.jpg"],
      description: "Modern Downtown Penthouse",
    },
    {
      id: "2",
      mls: "MLS002",
      address: { full: "Greenwich, CT", street: "200 Oak Ave", city: "Greenwich", state: "CT", zip: "06830" },
      price: 1450000,
      beds: 4,
      baths: 3,
      sqft: 4100,
      lat: 41.0534,
      lon: -73.5813,
      type: "House",
      status: "Active",
      listDate: "2025-02-10",
      listPrice: 1450000,
      photos: ["/suburban-family-home-backyard.jpg"],
      description: "Suburban Family Home",
    },
  ]
}
