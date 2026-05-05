"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import AdminAuthGuard from "@/components/admin-auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface LeadDetail {
  id: number
  name: string
  email: string
  phone: string
  status: string
  budget: string
  property_interest: string
  notes: string
  next_follow_up: string | null
}

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>()
  const [lead, setLead] = useState<LeadDetail | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/crm/leads/${params.id}`)
      .then((res) => res.json())
      .then((data) => setLead(data))
      .catch(() => {})
  }, [params.id])

  const saveLead = async () => {
    if (!lead) return
    setSaving(true)
    try {
      const res = await fetch(`/api/crm/leads/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          status: lead.status,
          propertyInterest: lead.property_interest,
          budget: lead.budget,
          notes: lead.notes,
          nextFollowUp: lead.next_follow_up ? new Date(lead.next_follow_up).toISOString() : null,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setLead(data)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-8">
          <div className="mb-6 flex items-center gap-3">
            <Link href="/admin/crm" className="text-muted-foreground transition hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Lead Details</h1>
          </div>

          {!lead ? (
            <div className="text-muted-foreground">Loading lead...</div>
          ) : (
            <div className="space-y-4 rounded-xl border bg-card p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Name</label>
                  <Input value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Status</label>
                  <select
                    value={lead.status}
                    onChange={(e) => setLead({ ...lead, status: e.target.value })}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="Hot">Hot</option>
                    <option value="Warm">Warm</option>
                    <option value="Cold">Cold</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Email</label>
                  <Input value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Phone</label>
                  <Input value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Budget</label>
                  <Input value={lead.budget} onChange={(e) => setLead({ ...lead, budget: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Next Follow-up</label>
                  <Input
                    type="datetime-local"
                    value={lead.next_follow_up ? new Date(lead.next_follow_up).toISOString().slice(0, 16) : ""}
                    onChange={(e) => setLead({ ...lead, next_follow_up: e.target.value ? new Date(e.target.value).toISOString() : null })}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Property Interest</label>
                <Input value={lead.property_interest} onChange={(e) => setLead({ ...lead, property_interest: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Notes</label>
                <Textarea rows={8} value={lead.notes} onChange={(e) => setLead({ ...lead, notes: e.target.value })} />
              </div>
              <Button onClick={saveLead} disabled={saving}>
                {saving ? "Saving..." : "Save Lead"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  )
}
