import { cookies } from "next/headers"
import { getCustomerById } from "@/lib/customer-db"
import { verifyCustomerSessionToken } from "@/lib/customer-auth"

export async function getAuthenticatedCustomer() {
  const cookieStore = await cookies()
  const token = cookieStore.get("customer_session")?.value
  const payload = verifyCustomerSessionToken(token)
  if (!payload) return null

  const customer = getCustomerById(payload.customerId)
  if (!customer) return null
  if (customer.email !== payload.email) return null

  return customer
}

export async function isCustomerAuthenticated() {
  return Boolean(await getAuthenticatedCustomer())
}
