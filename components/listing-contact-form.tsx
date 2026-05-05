"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getPrimaryRealtorProfile } from "@/lib/realtors"
import { Send } from "lucide-react"

interface PropertyOption {
  id: string
  address: string
  price?: number
}

interface Props {
  listingId?: string
  listingAddress?: string
  listingPrice?: number
  realtor?: {
    key: string
    name: string
    email?: string
    phone?: string
  }
  conversationKind?: "listing_specific" | "general_realtor"
  ctaLabel?: string
  propertyOptions?: PropertyOption[]
}

const GENERAL_INQUIRY_VALUE = "__general__"

export default function ListingContactForm({
  listingId,
  listingAddress = "",
  listingPrice,
  realtor,
  conversationKind = "listing_specific",
  ctaLabel = "Start private chat",
  propertyOptions = [],
}: Props) {
  const activeRealtor = realtor ?? getPrimaryRealtorProfile()
  const [form, setForm] = useState({
    name: "",
    email: "",
    inquiryIntent: "general",
    selectedPropertyId: listingId ?? GENERAL_INQUIRY_VALUE,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [usingAccountEmail, setUsingAccountEmail] = useState(false)

  const selectedProperty = useMemo(
    () =>
      form.selectedPropertyId === GENERAL_INQUIRY_VALUE
        ? null
        : propertyOptions.find((option) => option.id === form.selectedPropertyId) ?? null,
    [form.selectedPropertyId, propertyOptions],
  )

  const effectiveListingId = selectedProperty?.id ?? listingId ?? "0"
  const effectiveListingAddress = selectedProperty?.address ?? listingAddress
  const effectiveListingPrice = selectedProperty?.price ?? listingPrice
  const effectiveConversationKind =
    selectedProperty || conversationKind === "listing_specific" ? "listing_specific" : "general_realtor"

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.authenticated || !data.customer) return
        setUsingAccountEmail(true)
        setForm((current) => ({
          ...current,
          name: current.name || data.customer.name || "",
          email: data.customer.email || current.email,
        }))
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const sessionRes = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: effectiveListingId,
          listingAddress: effectiveListingAddress,
          listingPrice: effectiveListingPrice ? `$${effectiveListingPrice.toLocaleString()}` : "",
          name: form.name,
          email: form.email,
          inquiryIntent: form.inquiryIntent,
          conversationKind: effectiveConversationKind,
          realtorKey: activeRealtor.key,
          realtorName: activeRealtor.name,
          realtorEmail: activeRealtor.email ?? "",
          realtorPhone: activeRealtor.phone ?? "",
          source: effectiveConversationKind === "general_realtor" ? "general_chat" : "chat_inquiry",
        }),
      })

      if (!sessionRes.ok) {
        const errBody = await sessionRes.json().catch(() => ({}))
        throw new Error(errBody.error || `Server error ${sessionRes.status}`)
      }

      const data = await sessionRes.json()
      if (!data?.chatUrl) {
        throw new Error("Chat was created, but the redirect link was missing.")
      }

      window.location.assign(data.chatUrl)
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong."
      setError(msg)
      toast.error(msg)
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-border bg-background p-3">
        <p className="text-sm font-medium text-foreground">{activeRealtor.name}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {effectiveConversationKind === "general_realtor"
            ? "General inquiry with Safiyya Khan."
            : "This chat stays tied to the property you're asking about."}
        </p>
      </div>

      {propertyOptions.length > 0 && conversationKind === "general_realtor" && (
        <div>
        <Label htmlFor="property-select" className="text-sm font-medium">
            Property You&apos;re Inquiring About
        </Label>
          <Select
            value={form.selectedPropertyId}
            onValueChange={(value) => setForm((current) => ({ ...current, selectedPropertyId: value }))}
          >
              <SelectTrigger id="property-select" className="mt-1 w-full">
                <SelectValue placeholder="Select a property or keep this as a general inquiry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={GENERAL_INQUIRY_VALUE}>General inquiry only</SelectItem>
                {propertyOptions.map((property) => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.address}
                  {property.price ? ` · $${property.price.toLocaleString()}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-1 text-xs text-muted-foreground">
            Optional. Pick a property to turn this into a property-specific conversation right away.
          </p>
        </div>
      )}

      <div>
        <Label htmlFor="contact-name" className="text-sm font-medium">
          Full Name *
        </Label>
        <Input
          id="contact-name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Your name"
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor="contact-email" className="text-sm font-medium">
          Email *
        </Label>
        <Input
          id="contact-email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@example.com"
          className="mt-1"
          disabled={usingAccountEmail}
        />
        {usingAccountEmail && (
          <p className="mt-1 text-xs text-muted-foreground">
            Signed-in chats use your account email so your previous conversations stay connected.
          </p>
        )}
      </div>

      {error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting} className="w-full">
        <Send className="mr-2 h-4 w-4" />
        {submitting ? "Starting chat..." : ctaLabel}
      </Button>
    </form>
  )
}
