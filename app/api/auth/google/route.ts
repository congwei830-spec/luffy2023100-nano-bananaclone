import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const redirectTo = url.searchParams.get('redirectTo') ?? process.env.CALLBACK_URL

  const { data, error } = await supabaseServer.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo }
  })

  if (error) {
    return new NextResponse(error.message || 'Authentication error', { status: 500 })
  }

  if (data?.url) {
    return NextResponse.redirect(data.url)
  }

  return new NextResponse('No redirect URL returned', { status: 500 })
}
