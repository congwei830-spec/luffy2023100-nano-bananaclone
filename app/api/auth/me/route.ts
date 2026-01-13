import { NextResponse } from 'next/server'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

async function fetchUserWithAccessToken(token: string) {
  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseServiceRoleKey ?? ''
    }
  })
  if (!res.ok) return null
  return await res.json()
}

async function refreshTokens(refreshToken: string) {
  const body = new URLSearchParams()
  body.set('grant_type', 'refresh_token')
  body.set('refresh_token', refreshToken)

  const res = await fetch(`${supabaseUrl}/auth/v1/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      apikey: supabaseServiceRoleKey ?? ''
    },
    body: body.toString()
  })

  if (!res.ok) return null
  return await res.json()
}

export async function GET(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const accessMatch = cookie.match(/sb-access-token=([^;]+)/)
  const refreshMatch = cookie.match(/sb-refresh-token=([^;]+)/)
  const accessToken = accessMatch ? decodeURIComponent(accessMatch[1]) : undefined
  const refreshToken = refreshMatch ? decodeURIComponent(refreshMatch[1]) : undefined

  // Try to get user with access token
  if (accessToken) {
    const userData = await fetchUserWithAccessToken(accessToken)
    if (userData) return NextResponse.json({ user: userData })
    else console.warn('[auth/me] access token invalid or expired')
  }

  // Try to refresh tokens using refresh token
  if (refreshToken) {
    const tokenData = await refreshTokens(refreshToken)
    if (tokenData && tokenData.access_token) {
      const newAccess = tokenData.access_token
      const newRefresh = tokenData.refresh_token ?? refreshToken
      const expiresIn = tokenData.expires_in ?? 3600

      const userData = await fetchUserWithAccessToken(newAccess)
      if (!userData) console.warn('[auth/me] refreshed tokens but failed to fetch user')
      const res = NextResponse.json({ user: userData ?? null })

      const secure = process.env.NODE_ENV === 'production'
      res.cookies.set('sb-access-token', newAccess, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: Number(expiresIn) })
      res.cookies.set('sb-refresh-token', newRefresh, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 })

      return res
    }
    else console.warn('[auth/me] refresh token invalid or refresh failed')
  }

  return NextResponse.json({ user: null })
}
