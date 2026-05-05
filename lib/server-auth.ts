import { cookies } from "next/headers"
import { verifyAdminToken } from "@/lib/admin-auth"

export async function isAdminAuthenticated() {
  const cookieStore = await cookies()
  const token = cookieStore.get("admin_session")?.value
  return verifyAdminToken(token)
}
