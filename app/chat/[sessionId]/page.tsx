import { notFound } from "next/navigation"
import ChatView from "@/components/chat-view"
import { createChatAccessToken, getCustomerHistoryEmail, verifyChatAccessToken } from "@/lib/chat-access"
import { getAuthenticatedCustomer } from "@/lib/customer-server-auth"

interface DjangoMessage {
  id: number
  role: "user" | "agent"
  content: string
  created_at: string
}

interface DjangoSession {
  id: string
  listing_id: number
  listing_address: string
  listing_price: string
  conversation_kind: "listing_specific" | "general_realtor"
  customer_account_id?: number | null
  realtor_name: string
  realtor_email: string
  realtor_phone: string
  user_name: string
  user_email: string
  user_phone: string
  inquiry_intent: string
  preferred_contact_method: string
  messages: DjangoMessage[]
}

const DJANGO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

async function getSession(sessionId: string): Promise<DjangoSession | null> {
  try {
    const res = await fetch(`${DJANGO}/api/chat/sessions/${sessionId}/`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

interface Props {
  params: Promise<{ sessionId: string }>
  searchParams: Promise<{ token?: string; historyToken?: string }>
}

export default async function ChatPage({ params, searchParams }: Props) {
  const { sessionId } = await params
  const { token, historyToken } = await searchParams

  const session = await getSession(sessionId)
  if (!session) notFound()

  const authenticatedCustomer = await getAuthenticatedCustomer()
  const hasSessionAccess = verifyChatAccessToken(token, sessionId)
  const historyEmail = getCustomerHistoryEmail(historyToken)
  const hasHistoryAccess =
    Boolean(historyEmail) && historyEmail === String(session.user_email ?? "").trim().toLowerCase()
  const hasAuthenticatedAccess = Boolean(
    authenticatedCustomer &&
      ((typeof session.customer_account_id === "number" && session.customer_account_id === authenticatedCustomer.id) ||
        authenticatedCustomer.email === String(session.user_email ?? "").trim().toLowerCase()),
  )

  if (!hasSessionAccess && !hasHistoryAccess && !hasAuthenticatedAccess) notFound()

  const accessToken = hasSessionAccess ? token! : createChatAccessToken(sessionId)
  const historyUrl = hasHistoryAccess ? `/chat?historyToken=${encodeURIComponent(historyToken!)}` : undefined

  return (
    <ChatView
      sessionId={sessionId}
      listingId={String(session.listing_id)}
      listingAddress={session.listing_address ?? ""}
      listingPrice={session.listing_price ?? ""}
      conversationKind={session.conversation_kind ?? "listing_specific"}
      realtorName={session.realtor_name ?? ""}
      realtorEmail={session.realtor_email ?? ""}
      realtorPhone={session.realtor_phone ?? ""}
      userName={session.user_name}
      inquiryIntent={session.inquiry_intent ?? "general"}
      initialMessages={session.messages}
      accessToken={accessToken}
      historyUrl={historyUrl}
    />
  )
}
