"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    L: any
  }
}

interface MapComponentProps {
  selectedListings: number[]
}

export default function MapComponent({ selectedListings }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markersRef = useRef<any>({})

  const listings = [
    { id: 1, lat: 40.758, lng: -73.9855, title: "Modern Downtown Penthouse", price: "$2,850,000" },
    { id: 2, lat: 41.0534, lng: -73.5813, title: "Suburban Family Home", price: "$1,450,000" },
    { id: 3, lat: 34.0195, lng: -118.4912, title: "Coastal Estate Villa", price: "$3,200,000" },
    { id: 4, lat: 40.6782, lng: -73.9442, title: "Historic Brownstone", price: "$950,000" },
    { id: 5, lat: 40.7282, lng: -73.7949, title: "Contemporary Loft", price: "$1,200,000" },
    { id: 6, lat: 40.7829, lng: -73.9654, title: "Luxury Condo", price: "$1,800,000" },
    { id: 7, lat: 38.3031, lng: -122.458, title: "Vineyard Estate", price: "$2,500,000" },
    { id: 8, lat: 39.1911, lng: -106.8175, title: "Mountain Retreat", price: "$850,000" },
  ]

  useEffect(() => {
    if (!mapContainer.current) return

    // Dynamically load Leaflet
    if (!window.L) {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      document.head.appendChild(link)

      const script = document.createElement("script")
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"
      script.onload = initMap
      document.body.appendChild(script)
    } else {
      initMap()
    }
  }, [])

  const initMap = () => {
    if (!mapContainer.current || mapRef.current) return

    const L = window.L
    const map = L.map(mapContainer.current).setView([39.8283, -98.5795], 4)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    // Add markers for all listings
    listings.forEach((listing) => {
      const marker = L.marker([listing.lat, listing.lng])
        .bindPopup(`<div class="text-sm"><strong>${listing.title}</strong><br/>${listing.price}</div>`)
        .addTo(map)

      markersRef.current[listing.id] = marker
    })
  }

  useEffect(() => {
    // Update marker highlighting based on selected listings
    Object.entries(markersRef.current).forEach(([id, marker]: [string, any]) => {
      const isSelected = selectedListings.includes(Number(id))
      if (isSelected) {
        marker.setIcon(
          window.L?.icon({
            iconUrl:
              "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzhCNDMxMyIgZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyYzAgNSA4IDExIDggMTFzOC02IDgtMTFjMC01LjUyLTQuNDgtMTAtMTAtMTB6Ii8+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAxNGMtMS4xIDAtMi0uOS0yLTJzLjktMiAyLTIgMiAuOSAyIDItLjkgMi0yIDJ6Ii8+PC9zdmc+",
            iconSize: [32, 32],
            iconAnchor: [16, 32],
          }),
        )
      } else {
        marker.setIcon(
          window.L?.icon({
            iconUrl:
              "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI0Y1QzY1RiIgZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyYzAgNSA4IDExIDggMTFzOC02IDgtMTFjMC01LjUyLTQuNDgtMTAtMTAtMTB6Ii8+PHBhdGggZmlsbD0iI0Q5OUMzQiIgZD0iTTEyIDE0Yy0xLjEgMC0yLS45LTItMnMuOS0yIDItMiAyIC45IDIgMi0uOSAyLTIgMnoiLz48L3N2Zz4=",
            iconSize: [32, 32],
            iconAnchor: [16, 32],
          }),
        )
      }
    })
  }, [selectedListings])

  return <div ref={mapContainer} className="w-full h-full rounded-lg" />
}
