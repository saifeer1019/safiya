"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react"
import AdminAuthGuard from "@/components/admin-auth-guard"

interface Lead {
  id: number
  name: string
  email: string
  phone: string
  status: string
  budget: string
  property_interest: string
}

export default function CRMAdmin() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    try {
      const response = await fetch("/api/crm/leads")
      const data = await response.json()
      setLeads(data.leads || [])
    } catch (error) {
      console.error("[v0] Error fetching leads:", error)
    }
    setLoading(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure?")) return
    try {
      await fetch(`/api/crm/leads/${id}`, { method: "DELETE" })
      setLeads(leads.filter((l) => l.id !== id))
    } catch {
      alert("Failed to delete lead")
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-background">
        <div className="sticky top-16 z-40 border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
            <Link href="/admin" className="text-muted-foreground transition hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-primary">CRM Management</h1>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-8">
          {loading ? (
            <div>Loading leads...</div>
          ) : leads.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">No leads yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left font-semibold">Name</th>
                    <th className="px-4 py-3 text-left font-semibold">Email</th>
                    <th className="px-4 py-3 text-left font-semibold">Phone</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                    <th className="px-4 py-3 text-left font-semibold">Budget</th>
                    <th className="px-4 py-3 text-left font-semibold">Property Interest</th>
                    <th className="px-4 py-3 text-center font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b border-border hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <Link href={`/admin/crm/${lead.id}`} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                          {lead.name}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                      <td className="px-4 py-3">{lead.email}</td>
                      <td className="px-4 py-3">{lead.phone}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-1 text-xs font-medium ${
                            lead.status === "Hot"
                              ? "bg-red-100 text-red-700"
                              : lead.status === "Warm"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">{lead.budget}</td>
                      <td className="truncate px-4 py-3">{lead.property_interest}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleDelete(lead.id)}
                          className="text-red-500 transition hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  )
}
