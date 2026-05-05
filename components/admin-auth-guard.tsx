"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data) => {
        if (!data.authenticated) router.replace("/admin")
        else setChecking(false)
      })
      .catch(() => router.replace("/admin"))
  }, [router])

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Verifying access...</p>
      </div>
    )
  }
  return <>{children}</>
}
