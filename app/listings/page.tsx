"use client"

import { useEffect, useState } from "react"
import MapComponent from "@/components/map-component"
import ListingsFilter from "@/components/listings-filter"
import ListingsList from "@/components/listings-list"
import Navigation from "@/components/navigation"
import { getListings } from "@/lib/api"

type Listing = {
  id: number
  title: string
  price: string
  property_type: string
  status: string
  bedrooms: number
  bathrooms: string
  area_sqft: number | null
  address: string
  city: string
  neighborhood: string
  image: string | null
  image_url?: string | null
  latitude: number | null
  longitude: number | null
}

export default function ListingsPage() {
  const [filteredListings, setFilteredListings] = useState<number[]>([])
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedFilters, setSelectedFilters] = useState({
    priceMin: 0,
    priceMax: 5000000,
    beds: null as number | null,
    baths: null as number | null,
    propertyType: "all",
  })

  const handleFilterChange = (newFilters: any) => {
    setSelectedFilters(newFilters)
  }

  useEffect(() => {
    const loadListings = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const data = await getListings({
          property_type:
            selectedFilters.propertyType !== "all" ? selectedFilters.propertyType : undefined,
          min_price: selectedFilters.priceMin,
          max_price: selectedFilters.priceMax,
          bedrooms: selectedFilters.beds ?? undefined,
        })

        setListings(data)
        setFilteredListings(data.map((listing: Listing) => listing.id))
      } catch (loadError) {
        setListings([])
        setFilteredListings([])
        setError(loadError instanceof Error ? loadError.message : "Failed to fetch listings")
      } finally {
        setIsLoading(false)
      }
    }

    void loadListings()
  }, [selectedFilters])

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="flex flex-col lg:flex-row h-[calc(100vh-80px)]">
        {/* Map Section - Left Side */}
        <div className="w-full lg:w-1/2 h-96 lg:h-full border-b lg:border-b-0 lg:border-r border-muted">
          <MapComponent selectedListings={filteredListings} listings={listings} />
        </div>

        {/* Listings Section - Right Side */}
        <div className="w-full lg:w-1/2 flex flex-col overflow-hidden">
          <ListingsFilter onFilterChange={handleFilterChange} />
          <ListingsList listings={listings} isLoading={isLoading} error={error} />
        </div>
      </div>
    </div>
  )
}
