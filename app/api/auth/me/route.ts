import { NextResponse } from "next/server"
import { getAuthenticatedCustomer } from "@/lib/customer-server-auth"

export async function GET() {
  const customer = await getAuthenticatedCustomer()

  if (!customer) {
    return NextResponse.json({ authenticated: false, customer: null })
  }

  return NextResponse.json({
    authenticated: true,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
    },
  })
}
