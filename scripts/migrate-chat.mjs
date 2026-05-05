import { readFileSync } from "fs"
import { createRequire } from "module"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const require = createRequire(import.meta.url)
const __dirname = dirname(fileURLToPath(import.meta.url))

// Load .env.local manually
try {
  const envContent = readFileSync(join(__dirname, "../.env.local"), "utf-8")
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eqIdx = trimmed.indexOf("=")
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const value = trimmed.slice(eqIdx + 1).trim()
    if (!process.env[key]) process.env[key] = value
  }
} catch {}

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error("❌  DATABASE_URL is not set in .env.local")
  console.error("    Add this line to your .env.local file:")
  console.error("    DATABASE_URL=postgresql://user:password@host/database")
  process.exit(1)
}

const { neon } = require("@neondatabase/serverless")
const sql = neon(DATABASE_URL)

const statements = [
  `CREATE TABLE IF NOT EXISTS chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id INT NOT NULL,
    listing_address TEXT,
    listing_price TEXT,
    lead_id INT,
    user_name VARCHAR(255) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    user_phone VARCHAR(20),
    inquiry_intent VARCHAR(50) DEFAULT 'general',
    preferred_contact_method VARCHAR(20) DEFAULT 'email',
    source VARCHAR(50) DEFAULT 'chat_inquiry',
    status VARCHAR(20) DEFAULT 'new',
    priority VARCHAR(20) DEFAULT 'medium',
    assigned_to VARCHAR(255),
    last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_user_message_at TIMESTAMP,
    last_agent_message_at TIMESTAMP,
    unread_for_agent INT DEFAULT 0,
    unread_for_user INT DEFAULT 0,
    next_follow_up_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id SERIAL PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'agent')),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS idx_chat_sessions_listing ON chat_sessions(listing_id)`,
  `CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at)`,
]

console.log("Running chat migration against:", DATABASE_URL.replace(/:[^:@]+@/, ":***@"))

for (const stmt of statements) {
  try {
    await sql(stmt)
    const name = stmt.trim().split(/\s+/).slice(0, 4).join(" ")
    console.log(`✅  ${name}...`)
  } catch (err) {
    console.error(`❌  Failed: ${err.message}`)
    process.exit(1)
  }
}

console.log("\n✅  Migration complete — chat_sessions and chat_messages tables are ready.")
