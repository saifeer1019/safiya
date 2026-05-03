import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const params = searchParams.toString()

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/listings/${params ? `?${params}` : ""}`,
      { cache: "no-store" },
    )
    if (!res.ok) throw new Error("Django API error")
    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: "Failed to fetch listings" }, { status: 500 })
  }
}
