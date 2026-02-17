"use client"

import { useState } from "react"
import MapComponent from "@/components/map-component"
import ListingsFilter from "@/components/listings-filter"
import ListingsList from "@/components/listings-list"
import Navigation from "@/components/navigation"

export default function ListingsPage() {
  const [filteredListings, setFilteredListings] = useState<number[]>([])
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="flex flex-col lg:flex-row h-[calc(100vh-80px)]">
        {/* Map Section - Left Side */}
        <div className="w-full lg:w-1/2 h-96 lg:h-full border-b lg:border-b-0 lg:border-r border-muted">
          <MapComponent selectedListings={filteredListings} />
        </div>

        {/* Listings Section - Right Side */}
        <div className="w-full lg:w-1/2 flex flex-col overflow-hidden">
          <ListingsFilter onFilterChange={handleFilterChange} />
          <ListingsList filters={selectedFilters} onListingsChange={setFilteredListings} />
        </div>
      </div>
    </div>
  )
}
