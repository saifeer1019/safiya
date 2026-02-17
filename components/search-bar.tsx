"use client"

import type React from "react"

import { useState } from "react"
import { Search, MapPin } from "lucide-react"
import Link from "next/link"

export default function SearchBar() {
  const [searchQuery, setSearchQuery] = useState("")
  const [priceRange, setPriceRange] = useState("all")
  const [propertyType, setPropertyType] = useState("all")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Will integrate with listing search
    console.log({ searchQuery, priceRange, propertyType })
  }

  return (
    <div className="bg-card rounded-lg shadow-lg p-4 border border-muted">
      <form onSubmit={handleSearch} className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Location Search */}
        <div className="flex-1 min-w-0">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="City, neighborhood, or address"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            />
          </div>
        </div>

        {/* Property Type */}
        <div className="lg:w-40">
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
          >
            <option value="all">All Types</option>
            <option value="house">House</option>
            <option value="condo">Condo</option>
            <option value="apartment">Apartment</option>
            <option value="townhouse">Townhouse</option>
          </select>
        </div>

        {/* Price Range */}
        <div className="lg:w-40">
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
          >
            <option value="all">All Prices</option>
            <option value="0-500">Under $500K</option>
            <option value="500-1000">$500K - $1M</option>
            <option value="1000-2000">$1M - $2M</option>
            <option value="2000+">$2M+</option>
          </select>
        </div>

        {/* Search Button */}
        <Link
          href="/listings"
          className="lg:w-auto bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Search className="w-4 h-4" />
          Search
        </Link>
      </form>
    </div>
  )
}
