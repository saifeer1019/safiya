"use client"

import { Bed, Bath, Ruler } from "lucide-react"
import Link from "next/link"
import FavoritesButton from "@/components/favorites-button"

interface PropertyCardProps {
  property: {
    id: number
    title: string
    price?: string
    originalPrice?: string
    soldPrice?: string
    location: string
    beds: number
    baths: number
    sqft: string
    image: string
    featured?: boolean
  }
  sold?: boolean
}

export default function PropertyCard({ property, sold = false }: PropertyCardProps) {
  return (
    <Link href={`/listings/${property.id}`}>
      <div className="bg-card border border-muted rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
        {/* Image Container */}
        <div className="relative h-48 bg-muted overflow-hidden">
          <img
            src={property.image || "/placeholder.svg"}
            alt={property.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
          {property.featured && (
            <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold">
              Featured
            </div>
          )}
          {sold && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-white text-2xl font-bold">SOLD</div>
            </div>
          )}
          <div className="absolute top-2 left-2 z-10">
            <FavoritesButton
              id={String(property.id)}
              address={property.location}
              price={typeof property.price === "string" ? parseFloat(property.price.replace(/[^0-9.]/g, "")) || 0 : 0}
              image={property.image}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3 flex-1 flex flex-col">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-1 line-clamp-1">{property.title}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1 line-clamp-1">{property.location}</p>
          </div>

          {/* Price */}
          <div className="space-y-1">
            {sold ? (
              <>
                <p className="text-xs text-muted-foreground line-through">Listed: {property.originalPrice}</p>
                <p className="text-xl font-bold text-primary">Sold: {property.soldPrice}</p>
              </>
            ) : (
              <p className="text-2xl font-bold text-primary">{property.price}</p>
            )}
          </div>

          {/* Details */}
          <div className="flex gap-4 py-3 border-t border-b border-muted text-sm">
            <div className="flex items-center gap-1">
              <Bed className="w-4 h-4 text-primary" />
              <span className="text-foreground">{property.beds}</span>
            </div>
            <div className="flex items-center gap-1">
              <Bath className="w-4 h-4 text-primary" />
              <span className="text-foreground">{property.baths}</span>
            </div>
            <div className="flex items-center gap-1">
              <Ruler className="w-4 h-4 text-primary" />
              <span className="text-foreground">{property.sqft} sqft</span>
            </div>
          </div>

          <button className="w-full py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium">
            View Details
          </button>
        </div>
      </div>
    </Link>
  )
}
