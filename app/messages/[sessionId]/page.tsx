import { notFound, redirect } from "next/navigation"
import AgentChatView from "@/components/agent-chat-view"
import { isAdminAuthenticated } from "@/lib/server-auth"

interface DjangoMessage {
  id: number
  role: "user" | "agent"
  content: string
  created_at: string
}

interface DjangoSession {
  id: string
  lead_id: number | null
  listing_id: number
  listing_address: string
  listing_price: string
  conversation_kind: "listing_specific" | "general_realtor"
  realtor_key: string
  realtor_name: string
  realtor_email: string
  realtor_phone: string
  user_name: string
  user_email: string
  user_phone: string
  inquiry_intent: string
  preferred_contact_method: string
  status: string
  priority: string
  unread_for_agent: number
  next_follow_up_at: string | null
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
}

export default async function AgentChatPage({ params }: Props) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin")
  }

  const { sessionId } = await params
  const session = await getSession(sessionId)
  if (!session) notFound()

  return (
    <AgentChatView
      sessionId={sessionId}
      initialSession={{
        id: session.id,
        lead_id: session.lead_id,
        listing_id: session.listing_id,
        listing_address: session.listing_address ?? "",
        listing_price: session.listing_price ?? "",
        conversation_kind: session.conversation_kind ?? "listing_specific",
        realtor_key: session.realtor_key ?? "",
        realtor_name: session.realtor_name ?? "",
        realtor_email: session.realtor_email ?? "",
        realtor_phone: session.realtor_phone ?? "",
        user_name: session.user_name,
        user_email: session.user_email,
        user_phone: session.user_phone ?? "",
        inquiry_intent: session.inquiry_intent ?? "general",
        preferred_contact_method: session.preferred_contact_method ?? "email",
        status: session.status ?? "new",
        priority: session.priority ?? "medium",
        unread_for_agent: session.unread_for_agent ?? 0,
        next_follow_up_at: session.next_follow_up_at,
      }}
      initialMessages={session.messages}
    />
  )
}
