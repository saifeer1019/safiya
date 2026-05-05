import Link from "next/link"
import { MessageCircle, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ChatNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-6">
        <MessageCircle className="w-8 h-8 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-bold mb-2">Chat session not found</h1>
      <p className="text-muted-foreground mb-8 max-w-sm">
        This chat session may have expired or the link is invalid.
      </p>
      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/listings">
            <Home className="w-4 h-4 mr-2" />
            Browse Listings
          </Link>
        </Button>
      </div>
    </div>
  )
}
