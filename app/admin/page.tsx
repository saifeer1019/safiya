"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { LogOut, Plus, Settings } from "lucide-react"

interface AdminStats {
  totalListings: number
  activeLead: number
  blogPosts: number
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState("")
  const [stats, setStats] = useState<AdminStats>({ totalListings: 0, activeLead: 0, blogPosts: 0 })
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data) => {
        setIsAuthenticated(data.authenticated)
        if (data.authenticated) fetchStats()
      })
      .catch(() => {})
      .finally(() => setChecking(false))
  }, [])

  const fetchStats = async () => {
    try {
      const [listings, leads, posts] = await Promise.all([
        fetch("/api/listings").then((r) => r.json()),
        fetch("/api/crm/leads").then((r) => r.json()),
        fetch("/api/blog").then((r) => r.json()),
      ])
      setStats({
        totalListings: listings.listings?.length || 0,
        activeLead: leads.leads?.filter((l: any) => l.status === "Hot").length || 0,
        blogPosts: posts.posts?.length || 0,
      })
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError("")
    setLoading(true)
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        setIsAuthenticated(true)
        fetchStats()
      } else {
        setLoginError("Invalid password. Please try again.")
      }
    } catch {
      setLoginError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" })
    setIsAuthenticated(false)
    setPassword("")
  }

  const handleSyncListings = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/simplyrets/sync", { method: "POST" })
      const data = await response.json()
      alert(`Synced ${data.synced || 0} listings from SimplyRets`)
      fetchStats()
    } catch {
      alert("Failed to sync listings")
    }
    setLoading(false)
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card border border-muted rounded-lg p-8 shadow-lg">
          <h1 className="text-3xl font-bold mb-2 text-primary">Admin Portal</h1>
          <p className="text-muted-foreground mb-8">Enter your password to continue</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter admin password"
              />
            </div>
            {loginError && (
              <p className="text-sm text-red-500">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-2 rounded-lg hover:bg-primary/90 transition font-medium disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <div className="sticky top-16 z-40 bg-card border-b border-muted">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card border border-muted rounded-lg p-6">
            <div className="text-sm text-muted-foreground mb-2">Total Listings</div>
            <div className="text-3xl font-bold text-primary">{stats.totalListings}</div>
          </div>
          <div className="bg-card border border-muted rounded-lg p-6">
            <div className="text-sm text-muted-foreground mb-2">Hot Leads</div>
            <div className="text-3xl font-bold text-primary">{stats.activeLead}</div>
          </div>
          <div className="bg-card border border-muted rounded-lg p-6">
            <div className="text-sm text-muted-foreground mb-2">Blog Posts</div>
            <div className="text-3xl font-bold text-primary">{stats.blogPosts}</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-muted rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/admin/blog/new"
              className="flex items-center gap-3 p-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition"
            >
              <Plus className="w-5 h-5" />
              <span>Create Blog Post</span>
            </Link>
            <Link
              href="/admin/crm"
              className="flex items-center gap-3 p-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition"
            >
              <Settings className="w-5 h-5" />
              <span>Manage CRM</span>
            </Link>
            <button
              onClick={handleSyncListings}
              disabled={loading}
              className="flex items-center gap-3 p-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
              <span>{loading ? "Syncing..." : "Sync SimplyRets"}</span>
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/admin/listings"
            className="bg-card border border-muted rounded-lg p-6 hover:border-primary transition"
          >
            <h3 className="font-bold mb-2">Manage Listings</h3>
            <p className="text-sm text-muted-foreground">View and manage all property listings</p>
          </Link>
          <Link
            href="/admin/blog"
            className="bg-card border border-muted rounded-lg p-6 hover:border-primary transition"
          >
            <h3 className="font-bold mb-2">Blog Management</h3>
            <p className="text-sm text-muted-foreground">Create, edit, and publish blog posts</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
