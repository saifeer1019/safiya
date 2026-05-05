import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto"

const DEFAULT_TTL_MS = 30 * 24 * 60 * 60 * 1000
const CUSTOMER_AUTH_SECRET = process.env.CUSTOMER_AUTH_SECRET || process.env.ADMIN_SECRET || "change-this-customer-auth-secret"

function sign(payload: string) {
  return createHmac("sha256", CUSTOMER_AUTH_SECRET).update(payload).digest("hex")
}

function encodeEmail(email: string) {
  return Buffer.from(email.trim().toLowerCase(), "utf-8").toString("base64url")
}

function decodeEmail(value: string) {
  try {
    return Buffer.from(value, "base64url").toString("utf-8")
  } catch {
    return null
  }
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":")
  if (!salt || !hash) return false
  const derived = scryptSync(password, salt, 64).toString("hex")
  try {
    return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(derived, "hex"))
  } catch {
    return false
  }
}

export function createCustomerSessionToken(customerId: number, email: string, ttlMs = DEFAULT_TTL_MS) {
  const expires = Date.now() + ttlMs
  const payload = `${customerId}.${encodeEmail(email)}.${expires}`
  return `${payload}.${sign(payload)}`
}

export function verifyCustomerSessionToken(token: string | undefined) {
  if (!token) return null
  const normalizedToken = token.trim()
  const parts = normalizedToken.split(".")
  if (parts.length !== 4) return null

  const [customerIdRaw, encodedEmail, expiresRaw, signature] = parts
  const payload = `${customerIdRaw}.${encodedEmail}.${expiresRaw}`
  const expected = sign(payload)

  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null
  } catch {
    return null
  }

  const expires = Number(expiresRaw)
  const customerId = Number(customerIdRaw)
  const email = decodeEmail(encodedEmail)?.trim().toLowerCase()

  if (!Number.isFinite(expires) || Date.now() >= expires) return null
  if (!Number.isFinite(customerId) || !email) return null

  return { customerId, email }
}
