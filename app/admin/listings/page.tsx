"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, MapPin, Bed, Bath } from "lucide-react"
import AdminAuthGuard from "@/components/admin-auth-guard"
import { Calendar } from "lucide-react"

interface Listing {
  id: number
  mls_id: string
  title: string
  price: number
  location: string
  beds: number
  baths: number
  sqft: number
  property_type: string
  status: string
}

export default function AdminListings() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("Active")

  useEffect(() => {
    fetchListings()
  }, [])

  const fetchListings = async () => {
    try {
      const response = await fetch(`/api/listings?status=${filter}`)
      const data = await response.json()
      setListings(data.listings || [])
    } catch (error) {
      console.error("[v0] Error fetching listings:", error)
    }
    setLoading(false)
  }

  useEffect(() => {
    setLoading(true)
    fetchListings()
  }, [filter])

  return (
    <AdminAuthGuard>
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-16 z-40 bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-muted-foreground hover:text-foreground transition">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-primary">Listings Management</h1>
          </div>
          <button
            onClick={() => alert('Click "Sync SimplyRets" button in admin dashboard to fetch latest listings')}
            className="px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition text-sm"
          >
            Last synced: Now
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-32 z-30 bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex gap-2">
            {["Active", "Sold", "Pending"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg transition ${
                  filter === status
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-8">Loading listings...</div>
        ) : listings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No listings found for this status</p>
            <Link href="/admin" className="text-primary hover:underline">
              Go back to admin dashboard
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {listings.map((listing) => (
              <div key={listing.id} className="bg-card border border-border rounded-lg overflow-hidden hover:border-primary transition">
                <Link href={`/listings/${listing.id}`} className="block p-6">
                  <h3 className="font-bold text-lg mb-2 line-clamp-1">{listing.title}</h3>

                  <div className="flex items-center gap-2 text-muted-foreground mb-4 text-sm">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{listing.location}</span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-2xl font-bold text-primary">${(listing.price / 1000000).toFixed(1)}M</span>
                    <span className="text-sm text-muted-foreground">MLS: {listing.mls_id}</span>
                  </div>

                  <div className="flex gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Bed className="w-4 h-4 text-muted-foreground" />
                      <span>{listing.beds} Beds</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bath className="w-4 h-4 text-muted-foreground" />
                      <span>{listing.baths} Baths</span>
                    </div>
                    <div className="text-muted-foreground">{listing.sqft?.toLocaleString()} sqft</div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{listing.property_type}</span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        listing.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : listing.status === "Sold"
                            ? "bg-gray-100 text-gray-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {listing.status}
                    </span>
                  </div>
                </Link>
                <div className="px-6 pb-4">
                  <Link
                    href={`/admin/listings/${listing.id}`}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Manage Open Houses
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </AdminAuthGuard>
  )
}
