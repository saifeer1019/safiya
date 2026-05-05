"use client"

import { useState, useCallback } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"

interface Props {
  photos: string[]
  address: string
}

export default function ListingPhotoGallery({ photos, address }: Props) {
  const allPhotos = photos.length > 0 ? photos : ["/placeholder.svg"]
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })

  const scrollPrev = useCallback(() => {
    if (!emblaApi) return
    emblaApi.scrollPrev()
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (!emblaApi) return
    emblaApi.scrollNext()
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index)
      setSelectedIndex(index)
    },
    [emblaApi],
  )

  return (
    <div className="space-y-3">
      {/* Main carousel */}
      <div className="relative rounded-xl overflow-hidden bg-muted aspect-video group">
        <div className="overflow-hidden h-full" ref={emblaRef}>
          <div className="flex h-full">
            {allPhotos.map((url, i) => (
              <div key={i} className="flex-none w-full h-full">
                <img
                  src={url || "/placeholder.svg"}
                  alt={`${address} — photo ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {allPhotos.length > 1 && (
          <>
            <button
              onClick={scrollPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition opacity-0 group-hover:opacity-100"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition opacity-0 group-hover:opacity-100"
              aria-label="Next photo"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          {allPhotos.length > 1 && (
            <span className="bg-black/50 text-white text-sm px-3 py-1 rounded-full">
              {selectedIndex + 1} / {allPhotos.length}
            </span>
          )}
          <button
            onClick={() => setLightboxOpen(true)}
            className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition opacity-0 group-hover:opacity-100"
            aria-label="View fullscreen"
          >
            <Expand className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Thumbnail strip */}
      {allPhotos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {allPhotos.map((url, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              className={`flex-none w-20 h-14 rounded-lg overflow-hidden transition ring-2 ${
                i === selectedIndex ? "ring-primary" : "ring-transparent hover:ring-primary/50"
              }`}
            >
              <img
                src={url || "/placeholder.svg"}
                alt={`Thumbnail ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white w-10 h-10 flex items-center justify-center hover:bg-white/20 rounded-full transition"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
          {allPhotos.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white p-2 hover:bg-white/20 rounded-full transition"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex((i) => (i - 1 + allPhotos.length) % allPhotos.length) }}
                aria-label="Previous"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white p-2 hover:bg-white/20 rounded-full transition"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex((i) => (i + 1) % allPhotos.length) }}
                aria-label="Next"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}
          <img
            src={allPhotos[selectedIndex] || "/placeholder.svg"}
            alt={`${address} — photo ${selectedIndex + 1}`}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="absolute bottom-4 text-white/70 text-sm">
            {selectedIndex + 1} / {allPhotos.length}
          </div>
        </div>
      )}
    </div>
  )
}
