import { createHmac, timingSafeEqual } from "crypto"

const DEFAULT_TTL_MS = 30 * 24 * 60 * 60 * 1000

function getChatAccessSecret() {
  return process.env.CHAT_ACCESS_SECRET || process.env.ADMIN_SECRET || "change-this-chat-secret"
}

function sign(payload: string) {
  return createHmac("sha256", getChatAccessSecret()).update(payload).digest("hex")
}

function normalizeToken(token: string | undefined) {
  if (!token) return ""

  let normalizedToken = token.trim()
  try {
    normalizedToken = decodeURIComponent(normalizedToken)
  } catch {
    normalizedToken = normalizedToken.trim()
  }

  return normalizedToken
}

export function createChatAccessToken(sessionId: string, ttlMs = DEFAULT_TTL_MS) {
  const expires = Date.now() + ttlMs
  const payload = `${sessionId}.${expires}`
  return `${payload}.${sign(payload)}`
}

export function verifyChatAccessToken(token: string | undefined, sessionId: string) {
  const normalizedToken = normalizeToken(token)
  if (!normalizedToken) return false

  const parts = normalizedToken.split(".")
  if (parts.length !== 3) return false

  const [tokenSessionId, expiresRaw, signature] = parts
  if (tokenSessionId !== sessionId) return false

  const payload = `${tokenSessionId}.${expiresRaw}`
  const expected = sign(payload)

  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false
  } catch {
    return false
  }

  const expires = Number(expiresRaw)
  return Number.isFinite(expires) && Date.now() < expires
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

export function createCustomerHistoryToken(email: string, ttlMs = DEFAULT_TTL_MS) {
  const normalizedEmail = email.trim().toLowerCase()
  const expires = Date.now() + ttlMs
  const payload = `${encodeEmail(normalizedEmail)}.${expires}`
  return `${payload}.${sign(payload)}`
}

export function getCustomerHistoryEmail(token: string | undefined) {
  const normalizedToken = normalizeToken(token)
  if (!normalizedToken) return null

  const parts = normalizedToken.split(".")
  if (parts.length !== 3) return null

  const [encodedEmail, expiresRaw, signature] = parts
  const payload = `${encodedEmail}.${expiresRaw}`
  const expected = sign(payload)

  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null
  } catch {
    return null
  }

  const expires = Number(expiresRaw)
  if (!Number.isFinite(expires) || Date.now() >= expires) return null

  const email = decodeEmail(encodedEmail)
  return email?.trim().toLowerCase() || null
}

export function verifyCustomerHistoryToken(token: string | undefined, email: string) {
  const tokenEmail = getCustomerHistoryEmail(token)
  return Boolean(tokenEmail && tokenEmail === email.trim().toLowerCase())
}
