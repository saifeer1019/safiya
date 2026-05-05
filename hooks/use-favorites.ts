"use client"

import { useState, useEffect, useCallback } from "react"

export interface Favorite {
  id: string
  address: string
  price: number
  image: string
}

const STORAGE_KEY = "saved_listings"

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setFavorites(JSON.parse(stored))
    } catch {}
  }, [])

  const isFavorited = useCallback((id: string) => favorites.some((f) => f.id === id), [favorites])

  const toggleFavorite = useCallback((item: Favorite) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === item.id)
      const next = exists ? prev.filter((f) => f.id !== item.id) : [...prev, item]
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  return { favorites, isFavorited, toggleFavorite, count: favorites.length }
}
