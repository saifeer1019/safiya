const BASE = process.env.NEXT_PUBLIC_API_URL

export async function getListings(filters?: {
  property_type?: string
  min_price?: number
  max_price?: number
  bedrooms?: number
  city?: string
}) {
  const params = new URLSearchParams()
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined) params.set(k, String(v))
    })
  }
  const res = await fetch(`${BASE}/api/listings/?${params}`)
  if (!res.ok) throw new Error("Failed to fetch listings")
  return res.json()
}

export async function getListing(id: number) {
  const res = await fetch(`${BASE}/api/listings/${id}/`)
  if (!res.ok) throw new Error("Failed to fetch listing")
  return res.json()
}

export async function sendAgentMessage(messages: { role: string; content: string }[]) {
  const res = await fetch(`${BASE}/api/agent/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  })
  if (!res.ok) throw new Error("Agent error")
  return res.json()
}
