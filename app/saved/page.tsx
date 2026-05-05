"use client"

import { useFavorites } from "@/hooks/use-favorites"
import Navigation from "@/components/navigation"
import Link from "next/link"
import { Heart, MapPin, Trash2, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function SavedListingsPage() {
  const { favorites, toggleFavorite, count } = useFavorites()

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-6 h-6 text-primary fill-primary" />
          <h1 className="text-3xl font-bold text-foreground">Saved Listings</h1>
          {count > 0 && (
            <span className="bg-primary/10 text-primary text-sm font-semibold px-3 py-1 rounded-full">
              {count} {count === 1 ? "property" : "properties"}
            </span>
          )}
        </div>

        {count === 0 ? (
          <div className="text-center py-24">
            <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No saved listings yet</h2>
            <p className="text-muted-foreground mb-8">
              Click the heart icon on any listing to save it here for later.
            </p>
            <Link href="/listings">
              <Button>
                Browse Listings
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="flex items-center gap-4 bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition group"
              >
                {/* Thumbnail */}
                <Link href={`/listings/${fav.id}`} className="flex-none">
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={fav.image || "/placeholder.svg"}
                      alt={fav.address}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link href={`/listings/${fav.id}`}>
                    <p className="font-bold text-primary text-lg hover:underline">
                      {fav.price > 0 ? `$${fav.price.toLocaleString()}` : "Price TBD"}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      {fav.address}
                    </p>
                  </Link>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-none">
                  <Link href={`/listings/${fav.id}`}>
                    <Button variant="outline" size="sm">
                      View
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </Link>
                  <button
                    onClick={() => toggleFavorite(fav)}
                    className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    aria-label="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-4 border-t border-border flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {count} saved {count === 1 ? "listing" : "listings"}
              </p>
              <Link href="/listings">
                <Button variant="outline" size="sm">
                  Browse More
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
