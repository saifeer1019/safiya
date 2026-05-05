import { mkdirSync } from "fs"
import { dirname, join } from "path"
import { DatabaseSync } from "node:sqlite"

export interface CustomerAccount {
  id: number
  name: string
  email: string
  passwordHash: string
  createdAt: string
  updatedAt: string
}

type CustomerRow = {
  id: number
  name: string
  email: string
  password_hash: string
  created_at: string
  updated_at: string
}

const DB_PATH = join(process.cwd(), "data", "customer-auth.sqlite")

let database: DatabaseSync | null = null

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function mapCustomer(row: CustomerRow | undefined | null): CustomerAccount | null {
  if (!row) return null
  return {
    id: Number(row.id),
    name: String(row.name),
    email: normalizeEmail(String(row.email)),
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }
}

function getDatabase() {
  if (database) return database

  mkdirSync(dirname(DB_PATH), { recursive: true })
  const db = new DatabaseSync(DB_PATH)
  db.exec(`
    CREATE TABLE IF NOT EXISTS customer_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_customer_accounts_email
      ON customer_accounts(email);
  `)

  database = db
  return db
}

export function getCustomerByEmail(email: string) {
  const normalizedEmail = normalizeEmail(email)
  const row = getDatabase()
    .prepare("SELECT * FROM customer_accounts WHERE email = ? LIMIT 1")
    .get(normalizedEmail) as CustomerRow | undefined
  return mapCustomer(row)
}

export function getCustomerById(id: number) {
  const row = getDatabase()
    .prepare("SELECT * FROM customer_accounts WHERE id = ? LIMIT 1")
    .get(id) as CustomerRow | undefined
  return mapCustomer(row)
}

export function createCustomerAccount(input: { name: string; email: string; passwordHash: string }) {
  const normalizedEmail = normalizeEmail(input.email)
  const now = new Date().toISOString()
  const db = getDatabase()
  const result = db
    .prepare(
      `INSERT INTO customer_accounts (name, email, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(input.name.trim(), normalizedEmail, input.passwordHash, now, now)

  return getCustomerById(Number(result.lastInsertRowid))
}
