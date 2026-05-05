"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Plus, Trash2, Calendar, Clock } from "lucide-react"
import AdminAuthGuard from "@/components/admin-auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

interface OpenHouse {
  id: number
  listing_id: number
  date: string
  start_time: string
  end_time: string
  notes: string | null
}

export default function AdminListingOpenHouses() {
  const params = useParams()
  const listingId = params.id as string

  const [openHouses, setOpenHouses] = useState<OpenHouse[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ date: "", start_time: "10:00", end_time: "12:00", notes: "" })
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchOpenHouses()
  }, [listingId])

  const fetchOpenHouses = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/listings/${listingId}/open-houses`)
      const data = await res.json()
      setOpenHouses(data.openHouses || [])
    } catch {
      console.error("Failed to fetch open houses")
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.date || !form.start_time || !form.end_time) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/listings/${listingId}/open-houses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error("Failed")
      setForm({ date: "", start_time: "10:00", end_time: "12:00", notes: "" })
      setShowForm(false)
      fetchOpenHouses()
    } catch {
      alert("Failed to add open house")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (ohId: number) => {
    if (!confirm("Remove this open house?")) return
    try {
      await fetch(`/api/admin/listings/${listingId}/open-houses?ohId=${ohId}`, {
        method: "DELETE",
      })
      setOpenHouses((prev) => prev.filter((oh) => oh.id !== ohId))
    } catch {
      alert("Failed to remove open house")
    }
  }

  const formatTime = (t: string) => {
    const [h, m] = t.split(":")
    const hour = parseInt(h)
    const ampm = hour >= 12 ? "PM" : "AM"
    return `${hour % 12 || 12}:${m} ${ampm}`
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="sticky top-16 z-40 bg-card border-b border-border">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/listings" className="text-muted-foreground hover:text-foreground transition">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-primary">Open Houses — Listing #{listingId}</h1>
            </div>
            <div className="flex gap-2">
              <Link href={`/listings/${listingId}`} target="_blank">
                <Button variant="outline" size="sm">View Listing</Button>
              </Link>
              <Button size="sm" onClick={() => setShowForm(!showForm)}>
                <Plus className="w-4 h-4 mr-1.5" />
                Add Open House
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          {/* Add Form */}
          {showForm && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">New Open House</h2>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="oh-date">Date *</Label>
                    <Input
                      id="oh-date"
                      type="date"
                      required
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      min={new Date().toISOString().split("T")[0]}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="oh-start">Start Time *</Label>
                    <Input
                      id="oh-start"
                      type="time"
                      required
                      value={form.start_time}
                      onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="oh-end">End Time *</Label>
                    <Input
                      id="oh-end"
                      type="time"
                      required
                      value={form.end_time}
                      onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="oh-notes">Notes (optional)</Label>
                  <Input
                    id="oh-notes"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="e.g. Light refreshments provided"
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Open House"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* List */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Scheduled Open Houses</h2>
            {loading ? (
              <p className="text-muted-foreground py-6 text-center">Loading...</p>
            ) : openHouses.length === 0 ? (
              <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
                <Calendar className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">No open houses scheduled</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-2 text-sm text-primary hover:underline"
                >
                  Add the first one
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {openHouses.map((oh) => {
                  const isPast = new Date(oh.date) < new Date(new Date().toDateString())
                  return (
                    <div
                      key={oh.id}
                      className={`flex items-center justify-between p-4 rounded-xl border ${
                        isPast ? "bg-muted/40 border-border opacity-60" : "bg-card border-border hover:border-primary/40"
                      } transition`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="bg-primary/10 rounded-lg p-2">
                          <Calendar className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {new Date(oh.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })}
                            {isPast && (
                              <span className="ml-2 text-xs text-muted-foreground font-normal">(Past)</span>
                            )}
                          </p>
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {formatTime(oh.start_time)} – {formatTime(oh.end_time)}
                            </span>
                            {oh.notes && (
                              <>
                                <span className="text-muted-foreground/40">·</span>
                                <span>{oh.notes}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(oh.id)}
                        className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                        aria-label="Delete open house"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminAuthGuard>
  )
}
