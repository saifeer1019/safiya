"use client"

import { Bed, Bath, Ruler, MapPin } from "lucide-react"
import Link from "next/link"

interface ListingsListProps {
  listings: {
    id: number
    title: string
    price: string
    bedrooms: number
    bathrooms: string
    area_sqft: number | null
    address: string
    city: string
    neighborhood: string
    image_url?: string | null
  }[]
  isLoading?: boolean
  error?: string | null
}

function formatPrice(price: string) {
  const amount = Number(price)
  if (Number.isNaN(amount)) return price
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function ListingsList({ listings, isLoading = false, error = null }: ListingsListProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="divide-y divide-border">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">
            <p>Loading listings...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-destructive">
            <p>{error}</p>
          </div>
        ) : listings.length > 0 ? (
          listings.map((listing) => (
            <Link key={listing.id} href={`/listings/${listing.id}`}>
              <div className="p-4 hover:bg-muted/50 transition cursor-pointer border-l-4 border-l-transparent hover:border-l-primary">
                <div className="flex gap-4">
                  {/* Image */}
                  <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={listing.image_url || "/placeholder.svg"}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg text-foreground mb-1 truncate">{listing.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                      <MapPin className="w-4 h-4" />
                      {[listing.neighborhood, listing.city, listing.address].filter(Boolean).join(", ")}
                    </p>

                    <div className="flex gap-4 mb-3 text-sm">
                      <div className="flex items-center gap-1 text-foreground">
                        <Bed className="w-4 h-4 text-primary" />
                        <span>
                          {listing.bedrooms} bed{listing.bedrooms !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-foreground">
                        <Bath className="w-4 h-4 text-primary" />
                        <span>
                          {listing.bathrooms} bath{listing.bathrooms !== "1.0" ? "s" : ""}
                        </span>
                      </div>
                      {listing.area_sqft ? (
                        <div className="flex items-center gap-1 text-foreground">
                          <Ruler className="w-4 h-4 text-primary" />
                          <span>{listing.area_sqft.toLocaleString()} sqft</span>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-primary">{formatPrice(listing.price)}</p>
                      <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium text-sm">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground">
            <p>No listings match your filters. Try adjusting your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
