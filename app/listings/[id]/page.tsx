import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import Navigation from "@/components/navigation"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import ListingPhotoGallery from "@/components/listing-photo-gallery"
import ListingContactForm from "@/components/listing-contact-form"
import MortgageCalculator from "@/components/mortgage-calculator"
import FavoritesButton from "@/components/favorites-button"
import ListingMap from "@/components/listing-map"
import ShareButton from "@/components/share-button"
import { getRealtorForListing } from "@/lib/realtors"
import {
  ChevronLeft,
  MapPin,
  Bed,
  Bath,
  Ruler,
  Home,
  Calendar,
  Clock,
  DollarSign,
  Tag,
  Car,
  Waves,
  TreePine,
  MessageCircle,
} from "lucide-react"

// ── Types ────────────────────────────────────────────────────────────────────

interface DjangoListing {
  id: number
  title: string
  description: string
  price: string
  property_type: string
  status: string
  bedrooms: number
  bathrooms: string
  area_sqft: number | null
  address: string
  city: string
  neighborhood: string
  image_url: string | null
  images: { id: number; image_url: string | null; order: number }[]
  has_garage: boolean
  has_yard: boolean
  has_pool: boolean
  latitude: number | null
  longitude: number | null
  created_at: string
}

// ── Data fetchers ─────────────────────────────────────────────────────────────

const DJANGO = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

async function getListing(id: string): Promise<DjangoListing | null> {
  try {
    const res = await fetch(`${DJANGO}/api/listings/${id}/`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

async function getComparables(id: string, price: number): Promise<DjangoListing[]> {
  try {
    const min = Math.round(price * 0.75)
    const max = Math.round(price * 1.25)
    const res = await fetch(
      `${DJANGO}/api/listings/?min_price=${min}&max_price=${max}`,
      { cache: "no-store" },
    )
    if (!res.ok) return []
    const data: DjangoListing[] = await res.json()
    return data.filter((l) => String(l.id) !== id).slice(0, 3)
  } catch {
    return []
  }
}

async function getOpenHouses(listingId: string) {
  try {
    // Open houses are stored in Neon, keyed by Django listing ID
    const { getSql } = await import("@/lib/db")
    const sql = getSql()
    return await sql`
      SELECT * FROM open_houses
      WHERE listing_id = ${listingId} AND date >= CURRENT_DATE
      ORDER BY date ASC, start_time ASC
      LIMIT 5
    `
  } catch {
    return []
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string> = {
  for_sale: "For Sale",
  for_rent: "For Rent",
  sold: "Sold",
}

const STATUS_CLASS: Record<string, string> = {
  for_sale: "bg-green-100 text-green-700 border-green-200 hover:bg-green-100",
  for_rent: "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100",
  sold: "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-100",
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) return { title: "Listing Not Found" }

  const price = `$${Number(listing.price).toLocaleString()}`
  const address = `${listing.address}, ${listing.city}`
  const description = listing.description
    ? listing.description.slice(0, 155)
    : `${listing.bedrooms} bed, ${listing.bathrooms} bath in ${listing.city}. Listed at ${price}.`

  return {
    title: `${address} — ${price}`,
    description,
    openGraph: {
      title: `${address} — ${price}`,
      description,
      images: listing.image_url
        ? [{ url: listing.image_url, width: 1200, height: 630, alt: address }]
        : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${address} — ${price}`,
      description,
      images: listing.image_url ? [listing.image_url] : [],
    },
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) notFound()

  const price = Number(listing.price) || 0
  const [comparables, openHouses] = await Promise.all([
    getComparables(id, price),
    getOpenHouses(id),
  ])

  // Prefer the ordered images[] array; fall back to the legacy single image field
  const photos: string[] = listing.images?.length
    ? listing.images.map((img) => img.image_url).filter(Boolean) as string[]
    : listing.image_url
    ? [listing.image_url]
    : []
  const formattedPrice = price ? `$${price.toLocaleString()}` : "Price Not Available"
  const beds = listing.bedrooms ?? 0
  const baths = Number(listing.bathrooms) || 0
  const sqft = listing.area_sqft || 0
  const pricePerSqft = price && sqft ? Math.round(price / sqft) : null
  const fullAddress = [listing.address, listing.neighborhood, listing.city]
    .filter(Boolean)
    .join(", ")
  const realtor = getRealtorForListing({
    id: listing.id,
    address: listing.address,
    city: listing.city,
    neighborhood: listing.neighborhood,
    price: listing.price,
    status: listing.status,
    property_type: listing.property_type,
    image_url: listing.image_url,
  })
  const statusLabel = STATUS_LABEL[listing.status] ?? listing.status
  const hasNextOpenHouse = openHouses.length > 0
  const whatsappNumber = (process.env.NEXT_PUBLIC_AGENT_WHATSAPP ?? "").replace(/\D/g, "")
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi! I'm interested in the property at ${fullAddress}.`)}`
    : null

  // Schema.org JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: fullAddress,
    description: listing.description || "",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || ""}/listings/${id}`,
    image: photos[0] || "",
    offers: { "@type": "Offer", price, priceCurrency: "USD" },
    address: {
      "@type": "PostalAddress",
      streetAddress: listing.address,
      addressLocality: listing.city,
      addressCountry: "US",
    },
    numberOfRooms: beds,
    floorSize: sqft
      ? { "@type": "QuantitativeValue", value: sqft, unitCode: "FTK" }
      : undefined,
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── Full-width gallery ─────────────────────────────────────── */}
      <div className="w-full bg-muted">
        <div className="max-w-6xl mx-auto">
          <ListingPhotoGallery photos={photos} address={fullAddress} />
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4">

        {/* Back + actions */}
        <div className="flex items-center justify-between py-4 border-b border-border">
          <Link
            href="/listings"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Listings
          </Link>
          <div className="flex items-center gap-2">
            <FavoritesButton id={String(listing.id)} address={fullAddress} price={price} image={photos[0] || ""} />
            <ShareButton title={fullAddress} />
          </div>
        </div>

        {/* ── Price + Address ─────────────────────────────────────── */}
        <div className="pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-baseline gap-3 flex-wrap mb-2">
                <h1 className="text-4xl font-bold text-foreground tracking-tight">
                  {formattedPrice}
                </h1>
                {pricePerSqft && (
                  <span className="text-sm text-muted-foreground">
                    ${pricePerSqft.toLocaleString()}/sqft
                  </span>
                )}
              </div>
              <p className="text-base text-muted-foreground flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                {fullAddress}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge className={STATUS_CLASS[listing.status] ?? ""}>{statusLabel}</Badge>
              {hasNextOpenHouse && (
                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                  <Calendar className="w-3 h-3 mr-1" />
                  Open House
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* ── Key stats strip ─────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 border-y border-border mb-8">
          {[
            { icon: Bed, label: "Beds", value: beds },
            { icon: Bath, label: "Baths", value: baths % 1 === 0 ? baths : baths.toFixed(1) },
            { icon: Ruler, label: "Sq Ft", value: sqft ? sqft.toLocaleString() : "—" },
            { icon: Home, label: "Type", value: listing.property_type.charAt(0).toUpperCase() + listing.property_type.slice(1) },
          ].map(({ icon: Icon, label, value }, i, arr) => (
            <div key={label} className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground leading-none mb-0.5">{label}</p>
                <p className="text-sm font-bold text-foreground">{value}</p>
              </div>
              {i < arr.length - 1 && <div className="h-6 w-px bg-border hidden sm:block ml-4" />}
            </div>
          ))}

          {/* Amenity chips */}
          {listing.has_garage && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              <Car className="w-3.5 h-3.5" /> Garage
            </div>
          )}
          {listing.has_pool && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              <Waves className="w-3.5 h-3.5" /> Pool
            </div>
          )}
          {listing.has_yard && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              <TreePine className="w-3.5 h-3.5" /> Yard
            </div>
          )}
        </div>

        {/* ── Main grid ───────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-16">

          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">

            {/* Description */}
            {listing.description && (
              <section>
                <h2 className="text-xl font-bold text-foreground mb-3">About This Property</h2>
                <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
                  {listing.description}
                </p>
              </section>
            )}

            {/* Open Houses */}
            {openHouses.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Open Houses
                </h2>
                <div className="space-y-3">
                  {openHouses.map((oh: any) => (
                    <div
                      key={oh.id}
                      className="flex items-center justify-between p-4 bg-primary/5 border border-primary/15 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Calendar className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-sm">
                            {new Date(oh.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                          {oh.notes && (
                            <p className="text-xs text-muted-foreground mt-0.5">{oh.notes}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
                        <Clock className="w-3.5 h-3.5" />
                        {oh.start_time?.slice(0, 5)} – {oh.end_time?.slice(0, 5)}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Property Details */}
            <section>
              <h2 className="text-xl font-bold text-foreground mb-4">Property Details</h2>
              <Card className="p-0 overflow-hidden">
                <div className="grid grid-cols-2 divide-x divide-y divide-border">
                  {[
                    { label: "Property Type", value: listing.property_type.charAt(0).toUpperCase() + listing.property_type.slice(1) },
                    { label: "Status", value: statusLabel },
                    { label: "Bedrooms", value: beds },
                    { label: "Bathrooms", value: baths % 1 === 0 ? baths : baths.toFixed(1) },
                    { label: "Square Feet", value: sqft ? `${sqft.toLocaleString()} sqft` : null },
                    { label: "Price / Sqft", value: pricePerSqft ? `$${pricePerSqft.toLocaleString()}` : null },
                    { label: "City", value: listing.city },
                    { label: "Neighborhood", value: listing.neighborhood || null },
                    { label: "Garage", value: listing.has_garage ? "Yes" : "No" },
                    { label: "Pool", value: listing.has_pool ? "Yes" : "No" },
                    { label: "Yard", value: listing.has_yard ? "Yes" : "No" },
                    { label: "Listed", value: new Date(listing.created_at).toLocaleDateString() },
                  ]
                    .filter((r) => r.value !== null && r.value !== undefined)
                    .map((row) => (
                      <div key={row.label} className="px-5 py-3.5">
                        <p className="text-xs text-muted-foreground mb-0.5">{row.label}</p>
                        <p className="text-sm font-semibold text-foreground">{row.value}</p>
                      </div>
                    ))}
                </div>
              </Card>
            </section>

            {/* Map */}
            {listing.latitude && listing.longitude && (
              <section>
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Location
                </h2>
                <div className="rounded-xl overflow-hidden border border-border">
                  <ListingMap
                    lat={listing.latitude}
                    lon={listing.longitude}
                    address={fullAddress}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">{fullAddress}</p>
              </section>
            )}

            {/* Similar Properties */}
            {comparables.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">Similar Properties</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {comparables.map((comp) => (
                    <Link key={comp.id} href={`/listings/${comp.id}`} className="group block">
                      <div className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md hover:border-primary/40 transition-all duration-200">
                        <div className="relative h-40 bg-muted overflow-hidden">
                          <img
                            src={comp.image_url || "/placeholder.svg"}
                            alt={comp.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_CLASS[comp.status] ?? ""}`}>
                            {STATUS_LABEL[comp.status] ?? comp.status}
                          </span>
                        </div>
                        <div className="p-3.5">
                          <p className="font-bold text-primary">
                            ${Number(comp.price).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 mb-2">
                            {comp.address}, {comp.city}
                          </p>
                          <div className="flex gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Bed className="w-3 h-3" /> {comp.bedrooms}
                            </span>
                            <span className="flex items-center gap-1">
                              <Bath className="w-3 h-3" /> {comp.bathrooms}
                            </span>
                            {comp.area_sqft && (
                              <span className="flex items-center gap-1">
                                <Ruler className="w-3 h-3" />
                                {comp.area_sqft.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-5">
            <div className="sticky top-24 space-y-5">
              <Card className="p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Contact Agent</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Usually responds within 2 hours
                    </p>
                  </div>
                  <Tag className="w-5 h-5 text-primary mt-0.5" />
                </div>
                <ListingContactForm
                  listingId={String(listing.id)}
                  listingAddress={fullAddress}
                  listingPrice={price}
                  realtor={{
                    key: realtor.key,
                    name: realtor.name,
                    email: realtor.email,
                    phone: realtor.phone,
                  }}
                />

                {whatsappUrl && (
                  <>
                    <div className="relative my-4">
                      <div className="absolute inset-0 flex items-center">
                        <Separator />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-card px-2 text-xs text-muted-foreground">or</span>
                      </div>
                    </div>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#20c05a] text-white font-medium text-sm py-2.5 rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Contact on WhatsApp
                    </a>
                  </>
                )}
              </Card>

              {price > 0 && (
                <Card className="p-6 shadow-sm">
                  <MortgageCalculator price={price} />
                </Card>
              )}

              <Card className="overflow-hidden border-border shadow-sm">
                <div
                  className="p-5"
                  style={{ backgroundImage: `linear-gradient(135deg, ${realtor.accentFrom}, ${realtor.accentTo})` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Your Realtor</p>
                      <h3 className="mt-2 text-xl font-semibold text-foreground">{realtor.name}</h3>
                      <p className="mt-1 text-sm text-foreground/80">{realtor.title}</p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 text-lg font-semibold text-foreground shadow-sm">
                      {realtor.name
                        .split(" ")
                        .slice(0, 2)
                        .map((part) => part.charAt(0))
                        .join("")}
                    </div>
                  </div>
                </div>
                <div className="space-y-4 p-5">
                  <p className="text-sm leading-6 text-muted-foreground">{realtor.bio}</p>
                  <div className="rounded-2xl border border-border bg-muted/20 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Specialty
                    </p>
                    <p className="mt-2 text-sm text-foreground">{realtor.specialty}</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <a href={`mailto:${realtor.email}`} className="block text-primary hover:underline">
                      {realtor.email}
                    </a>
                    <a href={`tel:${realtor.phone}`} className="block text-foreground hover:underline">
                      {realtor.phone}
                    </a>
                  </div>
                </div>
              </Card>

              {/* Quick facts */}
              <Card className="p-5 shadow-sm">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" /> Quick Facts
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">List Price</span>
                    <span className="font-semibold">{formattedPrice}</span>
                  </div>
                  {pricePerSqft && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Per Sqft</span>
                      <span className="font-semibold">${pricePerSqft.toLocaleString()}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bedrooms</span>
                    <span className="font-semibold">{beds}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bathrooms</span>
                    <span className="font-semibold">{baths % 1 === 0 ? baths : baths.toFixed(1)}</span>
                  </div>
                  {sqft > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Square Feet</span>
                      <span className="font-semibold">{sqft.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span className="font-semibold capitalize">{listing.property_type}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
