import { NextResponse } from 'next/server'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export async function POST(request: Request) {
  try {
    const cookie = request.headers.get('cookie') ?? ''
    const match = cookie.match(/sb-refresh-token=([^;]+)/)
    const refreshToken = match ? decodeURIComponent(match[1]) : undefined

    if (refreshToken && supabaseUrl) {
      try {
        // Try to revoke/logout via Supabase endpoint (best-effort)
        await fetch(`${supabaseUrl}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${refreshToken}`,
            apikey: supabaseServiceRoleKey ?? '',
            'Content-Type': 'application/json'
          }
        })
        console.log('[auth/logout] attempted revoke with refresh token')
      } catch (e) {
        console.warn('[auth/logout] revoke request failed', e)
        // ignore errors from revoke; we'll still clear cookies
      }
    }

    const res = NextResponse.redirect(new URL('/', request.url))
    res.cookies.set('sb-access-token', '', { httpOnly: true, path: '/', maxAge: 0 })
    res.cookies.set('sb-refresh-token', '', { httpOnly: true, path: '/', maxAge: 0 })
    return res
  } catch (err: any) {
    const res = NextResponse.redirect(new URL('/', request.url))
    res.cookies.set('sb-access-token', '', { httpOnly: true, path: '/', maxAge: 0 })
    res.cookies.set('sb-refresh-token', '', { httpOnly: true, path: '/', maxAge: 0 })
    return res
  }
}
