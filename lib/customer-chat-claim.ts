import { normalizeEmail } from "@/lib/customer-db"

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function claimChatsForCustomer(customerAccountId: number, email: string) {
  const res = await fetch(`${DJANGO}/api/chat/customer/claim/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Internal-Auth": process.env.ADMIN_SECRET || "",
    },
    body: JSON.stringify({
      customerAccountId,
      email: normalizeEmail(email),
    }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => "")
    throw new Error(body || "Could not sync previous chats")
  }

  return res.json().catch(() => ({ updated: 0 }))
}
