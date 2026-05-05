"use client"

import { Heart } from "lucide-react"
import { useFavorites, type Favorite } from "@/hooks/use-favorites"
import { cn } from "@/lib/utils"

interface Props {
  id: string
  address: string
  price: number
  image: string
  className?: string
}

export default function FavoritesButton({ id, address, price, image, className }: Props) {
  const { isFavorited, toggleFavorite } = useFavorites()
  const saved = isFavorited(id)

  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite({ id, address, price, image })
      }}
      aria-label={saved ? "Remove from saved" : "Save listing"}
      className={cn(
        "flex items-center justify-center w-9 h-9 rounded-full transition-colors",
        saved
          ? "bg-red-500 text-white hover:bg-red-600"
          : "bg-white/90 text-gray-600 hover:bg-white hover:text-red-500",
        className,
      )}
    >
      <Heart className={cn("w-4 h-4", saved && "fill-current")} />
    </button>
  )
}
