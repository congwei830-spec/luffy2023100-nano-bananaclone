"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabaseClient } from '@/lib/supabaseClient'

export default function AuthCallbackPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function handle() {
      try {
        // supabase-js provides a helper to parse the session from the URL after OAuth
        const { data, error } = await supabaseClient.auth.getSessionFromUrl({ storeSession: true })
        if (error) {
          setError(error.message)
          return
        }

        // session established; redirect to home
        router.replace('/')
      } catch (err: any) {
        setError(err?.message ?? String(err))
      }
    }

    handle()
  }, [router])

  return (
    <div className="container py-20">
      <h1 className="text-xl font-semibold">Signing you in…</h1>
      {error && <p className="text-sm text-destructive">Error: {error}</p>}
    </div>
  )
}
