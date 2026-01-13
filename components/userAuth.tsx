"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

type User = {
  email?: string | null
}

export default function UserAuth() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    let mounted = true

    async function load() {
      try {
        const res = await fetch('/api/auth/me')
        const json = await res.json()
        if (!mounted) return
        setUser(json?.user ?? null)
      } catch (e) {
        if (!mounted) return
        setUser(null)
      }
    }

    load()

    // no real-time subscription for cookie-based sessions here

    return () => {
      mounted = false
    }
  }, [])

  const handleSignOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    window.location.href = '/'
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm">{user.email}</span>
        <Button variant="ghost" onClick={handleSignOut}>Sign out</Button>
      </div>
    )
  }

  return (
    <Link href="/api/auth/google">
      <Button variant="outline" className="hidden md:inline-flex">Sign in with Google</Button>
    </Link>
  )
}
