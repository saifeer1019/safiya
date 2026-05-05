import { createHmac } from "crypto"

const ADMIN_SECRET = process.env.ADMIN_SECRET || "change-this-in-production-please"

export function createAdminToken(): string {
  const expires = Date.now() + 24 * 60 * 60 * 1000
  const payload = String(expires)
  const sig = createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex")
  return `${payload}.${sig}`
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false
  const dotIdx = token.lastIndexOf(".")
  if (dotIdx === -1) return false
  const payload = token.slice(0, dotIdx)
  const sig = token.slice(dotIdx + 1)
  const expected = createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex")
  if (sig !== expected) return false
  return Date.now() < parseInt(payload, 10)
}
