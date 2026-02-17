"use client"

import { useEffect, useState } from "react"
import { Bed, Bath, Ruler, MapPin } from "lucide-react"
import Link from "next/link"

interface ListingsListProps {
  filters: {
    priceMin: number
    priceMax: number
    beds: number | null
    baths: number | null
    propertyType: string
  }
  onListingsChange: (listingIds: number[]) => void
}

const allListings = [
  {
    id: 1,
    title: "Modern Downtown Penthouse",
    price: 2850000,
    location: "Downtown, NY",
    beds: 3,
    baths: 2,
    sqft: 3200,
    image: "/modern-downtown-penthouse-luxury-apartment.jpg",
    type: "condo",
  },
  {
    id: 2,
    title: "Suburban Family Home",
    price: 1450000,
    location: "Greenwich, CT",
    beds: 4,
    baths: 3,
    sqft: 4100,
    image: "/suburban-family-home-backyard.jpg",
    type: "house",
  },
  {
    id: 3,
    title: "Coastal Estate Villa",
    price: 3200000,
    location: "Malibu, CA",
    beds: 5,
    baths: 4,
    sqft: 5500,
    image: "/coastal-estate-villa-ocean-view.jpg",
    type: "house",
  },
  {
    id: 4,
    title: "Historic Brownstone",
    price: 950000,
    location: "Brooklyn, NY",
    beds: 3,
    baths: 2,
    sqft: 2800,
    image: "/historic-brownstone-renovated.jpg",
    type: "townhouse",
  },
  {
    id: 5,
    title: "Contemporary Loft",
    price: 1200000,
    location: "Lower East Side, NY",
    beds: 2,
    baths: 1,
    sqft: 2000,
    image: "/contemporary-loft-industrial.jpg",
    type: "apartment",
  },
  {
    id: 6,
    title: "Luxury Condo",
    price: 1800000,
    location: "Upper West Side, NY",
    beds: 3,
    baths: 2,
    sqft: 3100,
    image: "/luxury-condo-high-rise.jpg",
    type: "condo",
  },
  {
    id: 7,
    title: "Vineyard Estate",
    price: 2500000,
    location: "Napa Valley, CA",
    beds: 4,
    baths: 3,
    sqft: 4800,
    image: "/vineyard-estate-wine-country.jpg",
    type: "house",
  },
  {
    id: 8,
    title: "Mountain Retreat",
    price: 850000,
    location: "Aspen, CO",
    beds: 3,
    baths: 2,
    sqft: 3500,
    image: "/mountain-retreat-ski-resort.jpg",
    type: "house",
  },
]

export default function ListingsList({ filters, onListingsChange }: ListingsListProps) {
  const [filteredListings, setFilteredListings] = useState(allListings)

  useEffect(() => {
    const filtered = allListings.filter((listing) => {
      const priceMatch = listing.price >= filters.priceMin && listing.price <= filters.priceMax
      const bedsMatch = !filters.beds || listing.beds >= filters.beds
      const bathsMatch = !filters.baths || listing.baths >= filters.baths
      const typeMatch = filters.propertyType === "all" || listing.type === filters.propertyType

      return priceMatch && bedsMatch && bathsMatch && typeMatch
    })

    setFilteredListings(filtered)
    onListingsChange(filtered.map((l) => l.id))
  }, [filters, onListingsChange])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="divide-y divide-border">
        {filteredListings.length > 0 ? (
          filteredListings.map((listing) => (
            <Link key={listing.id} href={`/listings/${listing.id}`}>
              <div className="p-4 hover:bg-muted/50 transition cursor-pointer border-l-4 border-l-transparent hover:border-l-primary">
                <div className="flex gap-4">
                  {/* Image */}
                  <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={listing.image || "/placeholder.svg"}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg text-foreground mb-1 truncate">{listing.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                      <MapPin className="w-4 h-4" />
                      {listing.location}
                    </p>

                    <div className="flex gap-4 mb-3 text-sm">
                      <div className="flex items-center gap-1 text-foreground">
                        <Bed className="w-4 h-4 text-primary" />
                        <span>
                          {listing.beds} bed{listing.beds !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-foreground">
                        <Bath className="w-4 h-4 text-primary" />
                        <span>
                          {listing.baths} bath{listing.baths !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-foreground">
                        <Ruler className="w-4 h-4 text-primary" />
                        <span>{listing.sqft.toLocaleString()} sqft</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-primary">${(listing.price / 1000000).toFixed(2)}M</p>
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
