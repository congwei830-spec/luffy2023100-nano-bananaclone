import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const code = url.searchParams.get('code')
    if (!code) {
      console.warn('[auth/callback] missing code in request URL')
      return new NextResponse('Missing code', { status: 400 })
    }

    const { data, error } = await supabaseServer.auth.exchangeCodeForSession(code)
    if (error || !data?.session) {
      console.error('[auth/callback] exchangeCodeForSession error', error)
      return new NextResponse(error?.message ?? 'Failed to exchange code for session', { status: 500 })
    }

    const session = data.session
    const accessToken = session.access_token
    const refreshToken = session.refresh_token
    const expiresIn = session.expires_in ?? 3600

    const res = NextResponse.redirect(new URL('/', request.url))

    const secure = process.env.NODE_ENV === 'production'
    const maxAge = Number(expiresIn)

    // set httpOnly cookies for access and refresh tokens
    try {
      res.cookies.set('sb-access-token', accessToken, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge })
      res.cookies.set('sb-refresh-token', refreshToken, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 })
    } catch (e) {
      console.error('[auth/callback] failed setting cookies', e)
    }

    return res
  } catch (err: any) {
    return new NextResponse(err?.message ?? 'Server error', { status: 500 })
  }
}
