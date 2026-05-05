import Link from "next/link"
import Navigation from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Home, Search } from "lucide-react"

export default function ListingNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-lg mx-auto px-4 py-32 text-center">
        <p className="text-6xl font-black text-primary/20 mb-4">404</p>
        <h1 className="text-2xl font-bold text-foreground mb-3">Listing Not Found</h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          This property may have been sold, removed, or the link may be incorrect.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/listings">
            <Button>
              <Search className="w-4 h-4 mr-2" />
              Browse All Listings
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
