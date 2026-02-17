"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Navigation from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, MapPin, Bed, Bath, Ruler, DollarSign, Home, TrendingUp } from "lucide-react"
import Link from "next/link"

interface ListingDetails {
  id: string
  mlsId?: string
  listPrice?: number
  address?: string
  city?: string
  state?: string
  postalCode?: string
  property?: {
    bedrooms?: number
    bathsFull?: number
    bathsHalf?: number
    area?: number
    yearBuilt?: number
    lotArea?: number
    propertyType?: string
    unitCount?: number
    poolArea?: boolean
  }
  photos?: Array<{ url: string }>
  description?: string
  publicRemarks?: string
  agent?: {
    id?: string
    firstName?: string
    lastName?: string
    email?: string
    phone?: string
    office?: {
      name?: string
      phone?: string
    }
  }
  office?: {
    name?: string
    phone?: string
  }
  listDate?: string
  listPrice?: number
  soldDate?: string
  soldPrice?: number
  daysOnMarket?: number
  tax?: {
    taxAnnualAmount?: number
    taxYear?: number
  }
  mls?: {
    status?: string
    statusChangeDate?: string
  }
  geo?: {
    lat?: number
    lon?: number
  }
  latitude?: number
  longitude?: number
  title?: string
  price?: number
  location?: string
  beds?: number
  baths?: number
  sqft?: string
  image_url?: string
  image_urls?: string[]
  photos_array?: string[]
}

export default function ListingDetailsPage() {
  const params = useParams()
  const id = params.id as string
  const [listing, setListing] = useState<ListingDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)

  useEffect(() => {
    async function fetchListing() {
      try {
        const response = await fetch(`/api/listings/${id}`)
        if (!response.ok) {
          throw new Error("Listing not found")
        }
        const data = await response.json()
        setListing(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load listing")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchListing()
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Loading listing details...</p>
        </div>
      </div>
    )
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Listing Not Found</h1>
          <p className="text-muted-foreground mb-8">{error || "Unable to load listing details"}</p>
          <Link href="/listings">
            <Button>Back to Listings</Button>
          </Link>
        </div>
      </div>
    )
  }

  const photoUrls = listing.photos?.map((p) => p.url) ||
    listing.photos_array || [listing.image_url || "/placeholder.svg"]
  const currentPhoto = photoUrls[currentPhotoIndex] || "/placeholder.svg"

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % photoUrls.length)
  }

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + photoUrls.length) % photoUrls.length)
  }

  const displayPrice = listing.listPrice || listing.price
  const formattedPrice = displayPrice ? `$${displayPrice.toLocaleString()}` : "Price Not Available"

  const beds = listing.property?.bedrooms ?? listing.beds ?? 0
  const baths = listing.property?.bathsFull ?? listing.baths ?? 0
  const sqft = listing.property?.area ?? listing.sqft ?? 0
  const yearBuilt = listing.property?.yearBuilt
  const propertyType = listing.property?.propertyType || "Property"
  const daysOnMarket = listing.daysOnMarket || 0

  const fullAddress =
    [listing.address, listing.city, listing.state, listing.postalCode].filter(Boolean).join(", ") ||
    listing.location ||
    "Address Not Available"

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/listings" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-6">
          <ChevronLeft className="w-4 h-4" />
          Back to Listings
        </Link>

        {/* Header with Price and Status */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">{formattedPrice}</h1>
              <p className="text-lg text-muted-foreground flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                {fullAddress}
              </p>
            </div>
            <div className="flex gap-2">
              {listing.mls?.status && (
                <Badge variant="outline" className="text-lg px-4 py-2">
                  {listing.mls.status}
                </Badge>
              )}
              {daysOnMarket > 0 && (
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  {daysOnMarket} Days on Market
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Photo Carousel - Left Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Main Image */}
            <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
              <img
                src={currentPhoto || "/placeholder.svg"}
                alt={`Property photo ${currentPhotoIndex + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Photo Navigation */}
              {photoUrls.length > 1 && (
                <>
                  <button
                    onClick={prevPhoto}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition z-10"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextPhoto}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition z-10"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>

                  {/* Photo Counter */}
                  <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentPhotoIndex + 1} / {photoUrls.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {photoUrls.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {photoUrls.map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentPhotoIndex(idx)}
                    className={`relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 transition ${
                      idx === currentPhotoIndex ? "ring-2 ring-primary" : "ring-1 ring-border hover:ring-primary"
                    }`}
                  >
                    <img
                      src={url || "/placeholder.svg"}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Property Details Grid */}
            <Card className="p-6 bg-card">
              <h2 className="text-2xl font-bold text-foreground mb-6">Property Details</h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex justify-center mb-2">
                    <Bed className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">Bedrooms</p>
                  <p className="text-2xl font-bold text-foreground">{beds}</p>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex justify-center mb-2">
                    <Bath className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">Bathrooms</p>
                  <p className="text-2xl font-bold text-foreground">{baths}</p>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex justify-center mb-2">
                    <Ruler className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">Square Feet</p>
                  <p className="text-2xl font-bold text-foreground">{sqft.toLocaleString()}</p>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex justify-center mb-2">
                    <Home className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="text-sm font-bold text-foreground">{propertyType}</p>
                </div>
              </div>

              {/* Additional Details */}
              <div className="space-y-3 border-t border-muted pt-6">
                {yearBuilt && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Year Built</span>
                    <span className="font-semibold text-foreground">{yearBuilt}</span>
                  </div>
                )}
                {listing.property?.lotArea && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Lot Area</span>
                    <span className="font-semibold text-foreground">
                      {listing.property.lotArea.toLocaleString()} sqft
                    </span>
                  </div>
                )}
                {listing.mlsId && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">MLS #</span>
                    <span className="font-semibold text-foreground">{listing.mlsId}</span>
                  </div>
                )}
                {listing.listDate && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Listed Date</span>
                    <span className="font-semibold text-foreground">
                      {new Date(listing.listDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Description */}
            {(listing.publicRemarks || listing.description) && (
              <Card className="p-6 bg-card">
                <h2 className="text-2xl font-bold text-foreground mb-4">Description</h2>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {listing.publicRemarks || listing.description}
                </p>
              </Card>
            )}
          </div>

          {/* Right Sidebar - Agent & Contact Info */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card className="p-6 bg-card sticky top-24">
              <h3 className="text-xl font-bold text-foreground mb-4">Contact Agent</h3>

              {listing.agent && (
                <div className="mb-4 pb-4 border-b border-muted">
                  <p className="font-semibold text-foreground mb-1">
                    {listing.agent.firstName} {listing.agent.lastName}
                  </p>
                  {listing.agent.phone && <p className="text-sm text-muted-foreground mb-2">{listing.agent.phone}</p>}
                  {listing.agent.email && <p className="text-sm text-muted-foreground mb-2">{listing.agent.email}</p>}
                </div>
              )}

              {(listing.office || listing.agent?.office) && (
                <div className="mb-4 pb-4 border-b border-muted">
                  <p className="text-sm font-semibold text-muted-foreground mb-1">OFFICE</p>
                  <p className="font-semibold text-foreground">{listing.office?.name || listing.agent?.office?.name}</p>
                  {(listing.office?.phone || listing.agent?.office?.phone) && (
                    <p className="text-sm text-muted-foreground">
                      {listing.office?.phone || listing.agent?.office?.phone}
                    </p>
                  )}
                </div>
              )}

              <Button className="w-full mb-2 bg-primary text-primary-foreground hover:bg-primary/90">
                Schedule Showing
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                Contact Agent
              </Button>
            </Card>

            {/* Tax Information */}
            {listing.tax?.taxAnnualAmount && (
              <Card className="p-6 bg-card">
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  Tax Information
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Annual Tax</span>
                    <span className="font-semibold text-foreground">
                      ${listing.tax.taxAnnualAmount.toLocaleString()}
                    </span>
                  </div>
                  {listing.tax.taxYear && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax Year</span>
                      <span className="font-semibold text-foreground">{listing.tax.taxYear}</span>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Property Status Timeline */}
            {listing.soldDate && (
              <Card className="p-6 bg-card">
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Sale Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sold Date</span>
                    <span className="font-semibold text-foreground">
                      {new Date(listing.soldDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sold Price</span>
                    <span className="font-bold text-primary">${listing.soldPrice?.toLocaleString() || "N/A"}</span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
