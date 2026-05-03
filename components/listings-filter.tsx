"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

interface ListingsFilterProps {
  onFilterChange: (filters: {
    priceMin: number
    priceMax: number
    beds: number | null
    baths: number | null
    propertyType: string
  }) => void
}

export default function ListingsFilter({ onFilterChange }: ListingsFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [priceRange, setPriceRange] = useState([0, 5000000])
  const [beds, setBeds] = useState<number | null>(null)
  const [baths, setBaths] = useState<number | null>(null)
  const [propertyType, setPropertyType] = useState("all")

  const handleFilterUpdate = (next?: Partial<{
    priceRange: number[]
    beds: number | null
    baths: number | null
    propertyType: string
  }>) => {
    const nextPriceRange = next?.priceRange ?? priceRange
    const nextBeds = next?.beds ?? beds
    const nextBaths = next?.baths ?? baths
    const nextPropertyType = next?.propertyType ?? propertyType

    onFilterChange({
      priceMin: nextPriceRange[0],
      priceMax: nextPriceRange[1],
      beds: nextBeds,
      baths: nextBaths,
      propertyType: nextPropertyType,
    })
  }

  const handlePriceChange = (index: number, value: number) => {
    const newRange = [...priceRange]
    newRange[index] = value
    setPriceRange(newRange)
  }

  const handleBedChange = (value: number | null) => {
    setBeds(beds === value ? null : value)
  }

  const handleBathChange = (value: number | null) => {
    setBaths(baths === value ? null : value)
  }

  return (
    <div className="border-b border-muted bg-card p-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-lg font-semibold text-foreground hover:text-primary transition"
      >
        <span>Filters</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="mt-4 space-y-6 pt-4 border-t border-muted">
          {/* Price Range */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Price Range</label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  max="5000000"
                  value={priceRange[0]}
                  onChange={(e) => {
                    const nextValue = Number.parseInt(e.target.value) || 0
                    const nextRange = [...priceRange]
                    nextRange[0] = nextValue
                    handlePriceChange(0, nextValue)
                    handleFilterUpdate({ priceRange: nextRange })
                  }}
                  className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-sm"
                  placeholder="Min"
                />
                <input
                  type="number"
                  min="0"
                  max="5000000"
                  value={priceRange[1]}
                  onChange={(e) => {
                    const nextValue = Number.parseInt(e.target.value) || 0
                    const nextRange = [...priceRange]
                    nextRange[1] = nextValue
                    handlePriceChange(1, nextValue)
                    handleFilterUpdate({ priceRange: nextRange })
                  }}
                  className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-sm"
                  placeholder="Max"
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>${(priceRange[0] / 1000000).toFixed(1)}M</span>
                <span>${(priceRange[1] / 1000000).toFixed(1)}M</span>
              </div>
            </div>
          </div>

          {/* Bedrooms */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Bedrooms</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  onClick={() => {
                    const nextBeds = beds === num ? null : num
                    handleBedChange(num)
                    handleFilterUpdate({ beds: nextBeds })
                  }}
                  className={`px-3 py-2 rounded-lg font-medium transition ${
                    beds === num ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
                  }`}
                >
                  {num}
                  {num === 5 ? "+" : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Bathrooms */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Bathrooms</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => {
                    const nextBaths = baths === num ? null : num
                    handleBathChange(num)
                    handleFilterUpdate({ baths: nextBaths })
                  }}
                  className={`px-3 py-2 rounded-lg font-medium transition ${
                    baths === num ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
                  }`}
                >
                  {num}
                  {num === 4 ? "+" : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Property Type */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => {
                const nextPropertyType = e.target.value
                setPropertyType(nextPropertyType)
                handleFilterUpdate({ propertyType: nextPropertyType })
              }}
              className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
            >
              <option value="all">All Types</option>
              <option value="house">House</option>
              <option value="condo">Condo</option>
              <option value="apartment">Apartment</option>
              <option value="townhouse">Townhouse</option>
            </select>
          </div>
        </div>
      )}
    </div>
  )
}
