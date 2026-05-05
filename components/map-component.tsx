"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    L: any
  }
}

interface MapListing {
  id: number
  title: string
  price: string
  latitude: number | null
  longitude: number | null
}

interface MapComponentProps {
  selectedListings: number[]
  listings?: MapListing[]
}

const YELLOW_ICON =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI0Y1QzY1RiIgZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyYzAgNSA4IDExIDggMTFzOC02IDgtMTFjMC01LjUyLTQuNDgtMTAtMTAtMTB6Ii8+PHBhdGggZmlsbD0iI0Q5OUMzQiIgZD0iTTEyIDE0Yy0xLjEgMC0yLS45LTItMnMuOS0yIDItMiAyIC45IDIgMi0uOSAyLTIgMnoiLz48L3N2Zz4="
const ORANGE_ICON =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzhCNDMxMyIgZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyYzAgNSA4IDExIDggMTFzOC02IDgtMTFjMC01LjUyLTQuNDgtMTAtMTAtMTB6Ii8+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAxNGMtMS4xIDAtMi0uOS0yLTJzLjktMiAyLTIgMiAuOSAyIDItLjkgMi0yIDJ6Ii8+PC9zdmc+"

let leafletLoader: Promise<any> | null = null

function ensureLeaflet() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Leaflet can only load in the browser"))
  }

  if (window.L) {
    return Promise.resolve(window.L)
  }

  if (leafletLoader) {
    return leafletLoader
  }

  leafletLoader = new Promise((resolve, reject) => {
    const existingStylesheet = document.querySelector('link[data-leaflet="true"]')
    if (!existingStylesheet) {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      link.dataset.leaflet = "true"
      document.head.appendChild(link)
    }

    const existingScript = document.querySelector('script[data-leaflet="true"]') as HTMLScriptElement | null
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.L), { once: true })
      existingScript.addEventListener("error", () => reject(new Error("Failed to load Leaflet")), { once: true })
      return
    }

    const script = document.createElement("script")
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"
    script.async = true
    script.dataset.leaflet = "true"
    script.onload = () => resolve(window.L)
    script.onerror = () => reject(new Error("Failed to load Leaflet"))
    document.body.appendChild(script)
  })

  return leafletLoader
}

export default function MapComponent({ selectedListings, listings = [] }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markersRef = useRef<Record<number, any>>({})

  const mappableListings = listings.filter((listing) => listing.latitude != null && listing.longitude != null)

  const makeIcon = (selected: boolean) =>
    window.L.icon({
      iconUrl: selected ? ORANGE_ICON : YELLOW_ICON,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    })

  const addMarkers = () => {
    if (!mapRef.current || !window.L) return
    const L = window.L

    Object.values(markersRef.current).forEach((marker: any) => marker.remove())
    markersRef.current = {}

    mappableListings.forEach((listing) => {
      const marker = L.marker([listing.latitude, listing.longitude], {
        icon: makeIcon(selectedListings.includes(listing.id)),
      })
        .bindPopup(
          `<div class="text-sm"><strong>${listing.title}</strong><br/>${Number(listing.price).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}</div>`,
        )
        .addTo(mapRef.current)

      markersRef.current[listing.id] = marker
    })

    if (mappableListings.length > 0) {
      const group = L.featureGroup(Object.values(markersRef.current))
      mapRef.current.fitBounds(group.getBounds().pad(0.2))
    }
  }

  useEffect(() => {
    let isMounted = true

    const initMap = async () => {
      if (!mapContainer.current || mapRef.current) return

      try {
        const L = await ensureLeaflet()
        if (!isMounted || !mapContainer.current || mapRef.current) return

        const map = L.map(mapContainer.current).setView([39.8283, -98.5795], 4)

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map)

        mapRef.current = map
        addMarkers()
      } catch (error) {
        console.error("Failed to initialize listings map:", error)
      }
    }

    void initMap()

    return () => {
      isMounted = false
      Object.values(markersRef.current).forEach((marker: any) => marker.remove())
      markersRef.current = {}

      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    addMarkers()
  }, [mappableListings, selectedListings])

  return <div ref={mapContainer} className="h-full w-full rounded-lg" />
}
