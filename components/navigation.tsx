"use client"

import Link from "next/link"
import { Menu, X, Heart, MessageCircle, LogOut } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useFavorites } from "@/hooks/use-favorites"

interface CustomerSummary {
  id: number
  name: string
  email: string
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [customer, setCustomer] = useState<CustomerSummary | null>(null)
  const { count } = useFavorites()
  const router = useRouter()

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data.customer) {
          setCustomer(data.customer)
        } else {
          setCustomer(null)
        }
      })
      .catch(() => setCustomer(null))
  }, [])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setCustomer(null)
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-muted shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary">
          Premier
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/listings" className="text-foreground hover:text-primary transition">
            Listings
          </Link>
          <Link href="/blog" className="text-foreground hover:text-primary transition">
            Blog
          </Link>
          <Link href="/saved" className="flex items-center gap-1.5 text-foreground hover:text-primary transition">
            <Heart className="w-4 h-4" />
            <span>Saved</span>
            {count > 0 && (
              <span className="bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center font-medium">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </Link>
          {customer ? (
            <>
              <Link href="/chat" className="text-foreground hover:text-primary transition">
                Hi, {customer.name.split(" ")[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-foreground hover:text-primary transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-foreground hover:text-primary transition">
                Log in
              </Link>
              <Link href="/signup" className="text-foreground hover:text-primary transition">
                Sign up
              </Link>
            </>
          )}
          <Link
            href="/chat"
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition flex items-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat</span>
          </Link>
        </div>

        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden bg-card border-t border-muted">
          <div className="px-4 py-4 space-y-4">
            <Link href="/listings" className="block text-foreground hover:text-primary transition">
              Listings
            </Link>
            <Link href="/blog" className="block text-foreground hover:text-primary transition">
              Blog
            </Link>
            <Link href="/saved" className="flex items-center gap-1.5 text-foreground hover:text-primary transition">
              <Heart className="w-4 h-4" />
              <span>Saved</span>
              {count > 0 && (
                <span className="bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center font-medium">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </Link>
            {customer ? (
              <>
                <Link href="/chat" className="block text-foreground hover:text-primary transition">
                  Hi, {customer.name.split(" ")[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-foreground hover:text-primary transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block text-foreground hover:text-primary transition">
                  Log in
                </Link>
                <Link href="/signup" className="block text-foreground hover:text-primary transition">
                  Sign up
                </Link>
              </>
            )}
            <Link
              href="/chat"
              className="block px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition text-center"
            >
              <MessageCircle className="inline-block w-4 h-4" />
              <span className="ml-1">Chat</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
