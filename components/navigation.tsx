"use client"

import Link from "next/link"
import { Menu, X } from "lucide-react"
import { useState } from "react"

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-muted shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary">
          Premier
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/listings" className="text-foreground hover:text-primary transition">
            Listings
          </Link>
          <Link href="/blog" className="text-foreground hover:text-primary transition">
            Blog
          </Link>
          <Link
            href="/crm"
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition"
          >
            Contact
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-card border-t border-muted">
          <div className="px-4 py-4 space-y-4">
            <Link href="/listings" className="block text-foreground hover:text-primary transition">
              Listings
            </Link>
            <Link href="/blog" className="block text-foreground hover:text-primary transition">
              Blog
            </Link>
            <Link
              href="/crm"
              className="block px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition text-center"
            >
              Contact
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
