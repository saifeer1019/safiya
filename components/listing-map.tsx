"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    L: any
  }
}

interface Props {
  lat: number
  lon: number
  address: string
}

export default function ListingMap({ lat, lon, address }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const init = () => {
      if (!containerRef.current || mapRef.current) return
      const L = window.L
      const map = L.map(containerRef.current).setView([lat, lon], 15)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map)
      L.marker([lat, lon])
        .bindPopup(`<strong>${address}</strong>`)
        .addTo(map)
        .openPopup()
      mapRef.current = map
    }

    if (window.L) {
      init()
    } else {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      document.head.appendChild(link)
      const script = document.createElement("script")
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"
      script.onload = init
      document.body.appendChild(script)
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [lat, lon, address])

  return <div ref={containerRef} className="w-full h-64 rounded-xl overflow-hidden" />
}
