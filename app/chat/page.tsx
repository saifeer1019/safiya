import Link from "next/link"
import { MessageCircle, Home, Clock } from "lucide-react"
import Navigation from "@/components/navigation"
import CustomerHistoryEntry from "@/components/customer-history-entry"
import ListingContactForm from "@/components/listing-contact-form"
import { Card } from "@/components/ui/card"
import { getCustomerHistoryEmail } from "@/lib/chat-access"
import { getPrimaryRealtorProfile } from "@/lib/realtors"
import { getAuthenticatedCustomer } from "@/lib/customer-server-auth"

interface LastMessage {
  id: number
  role: "user" | "agent"
  content: string
  created_at: string
}

interface CustomerSession {
  id: string
  listing_id: number
  listing_address: string
  listing_price: string
  conversation_kind: "listing_specific" | "general_realtor"
  customer_account_id?: number | null
  realtor_name: string
  user_name: string
  inquiry_intent: string
  preferred_contact_method: string
  status: string
  created_at: string
  last_message_at: string
  message_count: number
  last_message: LastMessage | null
  inbox_state: string
}

interface ListingOption {
  id: number
  address: string
  city: string
  neighborhood: string
  price: string
}

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
const REALTOR = getPrimaryRealtorProfile()

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

async function getCustomerSessions({
  email,
  customerAccountId,
}: {
  email: string
  customerAccountId?: number
}): Promise<CustomerSession[] | null> {
  try {
    const upstream = new URL(`${DJANGO}/api/chat/customer/sessions/`)
    upstream.searchParams.set("email", email)
    if (customerAccountId) {
      upstream.searchParams.set("customer_account_id", String(customerAccountId))
    }
    const res = await fetch(upstream.toString(), { cache: "no-store" })
    if (!res.ok) return null
    const data = await res.json()
    return data.sessions ?? []
  } catch {
    return null
  }
}

async function getListings(): Promise<ListingOption[]> {
  try {
    const res = await fetch(`${DJANGO}/api/listings/`, { cache: "no-store" })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

function ChatEntry({
  initialError = "",
  listings,
  authenticatedCustomer,
}: {
  initialError?: string
  listings: ListingOption[]
  authenticatedCustomer?: { name: string; email: string } | null
}) {
  const propertyOptions = listings.slice(0, 100).map((listing) => ({
    id: String(listing.id),
    address: [listing.address, listing.neighborhood, listing.city].filter(Boolean).join(", "),
    price: Number(listing.price) || undefined,
  }))

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-12 lg:grid-cols-[1.15fr_0.85fr]">
      <Card className="border-border bg-card p-6 shadow-sm">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-foreground">Start a private chat with {REALTOR.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask a general home-search question, or choose a property below if you already know which home you are asking about.
          </p>
          {!authenticatedCustomer && (
            <p className="mt-3 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Log in
              </Link>{" "}
              or{" "}
              <Link href="/signup" className="text-primary hover:underline">
                sign up
              </Link>{" "}
              to keep all your chats in one place automatically.
            </p>
          )}
        </div>
        <ListingContactForm
          listingId="0"
          listingAddress=""
          realtor={{
            key: REALTOR.key,
            name: REALTOR.name,
            email: REALTOR.email,
            phone: REALTOR.phone,
          }}
          conversationKind="general_realtor"
          ctaLabel={`Start chat with ${REALTOR.name.split(" ")[0]}`}
          propertyOptions={propertyOptions}
        />
      </Card>

      <CustomerHistoryEntry initialError={initialError} />
    </div>
  )
}

function SessionsList({ sessions, heading, subheading, historyToken }: { sessions: CustomerSession[]; heading: string; subheading: string; historyToken?: string }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{heading}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subheading}</p>
        </div>
        <MessageCircle className="h-6 w-6 text-muted-foreground" />
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center">
          <p className="font-semibold text-foreground">No conversations found</p>
          <p className="mt-1 text-sm text-muted-foreground">Start a new chat and it will appear here automatically.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {sessions.map((session) => {
            const lastMessageAt = session.last_message?.created_at || session.last_message_at || session.created_at
            const preview = session.last_message?.content || "No messages yet"
            const href = historyToken
              ? `/chat/${session.id}?historyToken=${encodeURIComponent(historyToken)}`
              : `/chat/${session.id}`
            return (
              <Link
                key={session.id}
                href={href}
                className="flex items-center gap-4 border-b border-border px-5 py-4 transition-colors last:border-b-0 hover:bg-muted/40"
              >
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Home className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {session.listing_address || session.realtor_name || "General conversation"}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {timeAgo(lastMessageAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-primary/80">
                    {session.conversation_kind === "general_realtor" ? "General inquiry · " : ""}
                    {session.listing_price ? `${session.listing_price} · ` : ""}
                    {session.inquiry_intent.replace(/_/g, " ")}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{preview}</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default async function CustomerChatHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ historyToken?: string }>
}) {
  const { historyToken } = await searchParams
  const authenticatedCustomer = await getAuthenticatedCustomer()
  const listings = await getListings()

  if (authenticatedCustomer && !historyToken) {
    const sessions = await getCustomerSessions({
      email: authenticatedCustomer.email,
      customerAccountId: authenticatedCustomer.id,
    })

    if (sessions !== null) {
      return (
        <div className="min-h-screen bg-background">
          <Navigation />
          <SessionsList
            sessions={sessions}
            heading="Your Conversations"
            subheading={`Signed in as ${authenticatedCustomer.email}`}
          />
        </div>
      )
    }
  }

  if (!historyToken) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <ChatEntry listings={listings} authenticatedCustomer={authenticatedCustomer} />
      </div>
    )
  }

  const email = getCustomerHistoryEmail(historyToken)
  if (!email) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <ChatEntry listings={listings} initialError="This chat history link is invalid or expired." authenticatedCustomer={authenticatedCustomer} />
      </div>
    )
  }

  const sessions = await getCustomerSessions({ email })
  if (sessions === null) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <ChatEntry listings={listings} initialError="We couldn't load your conversations right now." authenticatedCustomer={authenticatedCustomer} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <SessionsList
        sessions={sessions}
        heading="Your Conversations"
        subheading={`Showing chats for ${email}`}
        historyToken={historyToken}
      />
    </div>
  )
}
