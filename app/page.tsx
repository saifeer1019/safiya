import { Eye, TrendingUp } from "lucide-react"
import Link from "next/link"
import Navigation from "@/components/navigation"
import SearchBar from "@/components/search-bar"
import PropertyCard from "@/components/property-card"
import CategoryGrid from "@/components/category-grid"

const featuredListings = [
  {
    id: 1,
    title: "Modern Downtown Penthouse",
    price: "$2,850,000",
    location: "Downtown, NY",
    beds: 3,
    baths: 2,
    sqft: "3,200",
    image: "/modern-downtown-penthouse-luxury-apartment.jpg",
    featured: true,
  },
  {
    id: 2,
    title: "Suburban Family Home",
    price: "$1,450,000",
    location: "Greenwich, CT",
    beds: 4,
    baths: 3,
    sqft: "4,100",
    image: "/suburban-family-home-backyard.jpg",
    featured: false,
  },
  {
    id: 3,
    title: "Coastal Estate Villa",
    price: "$3,200,000",
    location: "Malibu, CA",
    beds: 5,
    baths: 4,
    sqft: "5,500",
    image: "/coastal-estate-villa-ocean-view.jpg",
    featured: false,
  },
  {
    id: 4,
    title: "Historic Brownstone",
    price: "$950,000",
    location: "Brooklyn, NY",
    beds: 3,
    baths: 2,
    sqft: "2,800",
    image: "/historic-brownstone-renovated.jpg",
    featured: false,
  },
]

const soldListings = [
  {
    id: 5,
    title: "Contemporary Loft",
    originalPrice: "$1,200,000",
    soldPrice: "$1,180,000",
    location: "Lower East Side, NY",
    beds: 2,
    baths: 1,
    sqft: "2,000",
    image: "/contemporary-loft-industrial.jpg",
  },
  {
    id: 6,
    title: "Luxury Condo",
    originalPrice: "$1,800,000",
    soldPrice: "$1,850,000",
    location: "Upper West Side, NY",
    beds: 3,
    baths: 2,
    sqft: "3,100",
    image: "/luxury-condo-high-rise.jpg",
  },
  {
    id: 7,
    title: "Vineyard Estate",
    originalPrice: "$2,500,000",
    soldPrice: "$2,450,000",
    location: "Napa Valley, CA",
    beds: 4,
    baths: 3,
    sqft: "4,800",
    image: "/vineyard-estate-wine-country.jpg",
  },
  {
    id: 8,
    title: "Mountain Retreat",
    originalPrice: "$850,000",
    soldPrice: "$875,000",
    location: "Aspen, CO",
    beds: 3,
    baths: 2,
    sqft: "3,500",
    image: "/mountain-retreat-ski-resort.jpg",
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] bg-primary overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('/luxury-real-estate-property-aerial-view.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex flex-col items-center justify-center px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 drop-shadow-lg">Safiyya Khan</h1>
            <p className="text-xl md:text-2xl text-white/90 drop-shadow-md">
              Your trusted guide to finding the perfect home
            </p>
          </div>
          <div className="w-full max-w-5xl">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center text-balance">Browse by Category</h2>
          <CategoryGrid />
        </div>
      </section>

      {/* Recently Listed */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              <h2 className="text-3xl font-bold text-balance">Recently Listed</h2>
            </div>
            <Link href="/listings" className="text-primary hover:text-primary/80 font-medium">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredListings.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Sold */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Eye className="w-6 h-6 text-primary" />
              <h2 className="text-3xl font-bold text-balance">Recently Sold</h2>
            </div>
            <Link href="/listings" className="text-primary hover:text-primary/80 font-medium">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {soldListings.map((property) => (
              <PropertyCard key={property.id} property={property} sold={true} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-primary">
        <div className="max-w-4xl mx-auto text-center text-primary-foreground space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-balance">Ready to Find Your Home?</h2>
          <p className="text-lg opacity-90">Let our experienced agents guide you through your real estate journey</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              href="/listings"
              className="px-8 py-3 bg-primary-foreground text-primary font-semibold rounded-lg hover:opacity-90 transition"
            >
              Browse Listings
            </Link>
            <Link
              href="/crm"
              className="px-8 py-3 border-2 border-primary-foreground text-primary-foreground font-semibold rounded-lg hover:bg-primary-foreground/10 transition"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Premier Real Estate</h3>
              <p className="opacity-80 text-sm">Your trusted partner in finding the perfect property.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm opacity-80">
                <li>
                  <Link href="/listings" className="hover:opacity-100">
                    Listings
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:opacity-100">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/crm" className="hover:opacity-100">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm opacity-80">
                <li>
                  <Link href="#" className="hover:opacity-100">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:opacity-100">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:opacity-100">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <p className="text-sm opacity-80">
                Email: info@premiere.re
                <br />
                Phone: (555) 123-4567
              </p>
            </div>
          </div>
          <div className="border-t border-background/20 pt-8 text-sm text-center opacity-70">
            <p>&copy; 2025 Premier Real Estate. All rights reserved.</p>
            <Link href="/admin" className="inline-block mt-2 hover:opacity-100 transition">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
