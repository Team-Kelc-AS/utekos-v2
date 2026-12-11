import { createHash, randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { studioApi, studioEnabled, studioPath } from '@/lib/snapStudio'

const scope = 'https://auth.snapchat.com/oauth2/api/camkit_lens_push_to_device'
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }
const transactionCookie = 'snap-studio-transaction'
const tokenCookie = 'snap-studio-session'
const options = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV !== 'development', path: studioApi } as const
type Context = { params: Promise<{ step: string }> }

function originFor(request: NextRequest) {
  return process.env.VERCEL_ENV === 'preview' ? 'https://preview.utekos.no' : request.nextUrl.origin
}

export async function GET(request: NextRequest, { params }: Context) {
  if (!studioEnabled) return new Response(null, { status: 404 })
  const { step } = await params
  const origin = originFor(request)
  const clientId = process.env.SNAP_LOGIN_KIT_STAGING_CLIENT_ID?.trim()
  if (!clientId) return new Response('Login Kit mangler staging-klient-ID.', { status: 503, headers })
  const redirectUri = origin + studioApi + '/callback'
  if (step === 'login') {
    const state = randomBytes(32).toString('base64url')
    const verifier = randomBytes(48).toString('base64url')
    const url = new URL('https://accounts.snapchat.com/accounts/oauth2/auth')
    url.search = new URLSearchParams({
      client_id: clientId, response_type: 'code', redirect_uri: redirectUri, scope, state,
      code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url')
    }).toString()
    const response = NextResponse.redirect(url, { headers })
    response.cookies.set(transactionCookie, state + '.' + verifier, { ...options, maxAge: 600 })
    response.cookies.set(tokenCookie, '', { ...options, maxAge: 0 })
    return response
  }
  if (step !== 'callback') return new Response(null, { status: 404 })
  const back = (ok: boolean) => {
    const url = new URL(studioPath, origin)
    url.searchParams.set('login', ok ? 'ok' : 'failed')
    const response = NextResponse.redirect(url, { headers })
    response.cookies.set(transactionCookie, '', { ...options, maxAge: 0 })
    return response
  }
  const [state, verifier] = (request.cookies.get(transactionCookie)?.value ?? '').split('.')
  const code = request.nextUrl.searchParams.get('code')
  if (!state || !verifier || !code || request.nextUrl.searchParams.get('state') !== state) return back(false)
  const exchange = await fetch('https://accounts.snapchat.com/accounts/oauth2/token', {
    method: 'POST', cache: 'no-store',
    body: new URLSearchParams({ client_id: clientId, grant_type: 'authorization_code', code,
      code_verifier: verifier, redirect_uri: redirectUri })
  })
  if (!exchange.ok) return back(false)
  const data = await exchange.json()
  if (typeof data.access_token !== 'string' || !data.access_token) return back(false)
  const response = back(true)
  response.cookies.set(tokenCookie, data.access_token, { ...options, maxAge: Math.min(120, Number(data.expires_in) || 120) })
  return response
}

export async function POST(request: NextRequest, { params }: Context) {
  if (!studioEnabled || (await params).step !== 'session') return new Response(null, { status: 404 })
  if (request.headers.get('origin') !== originFor(request)) return new Response(null, { status: 403, headers })
  const token = request.cookies.get(tokenCookie)?.value
  if (!token) return new Response(null, { status: 401, headers })
  const response = NextResponse.json({ token }, { headers })
  response.cookies.set(tokenCookie, '', { ...options, maxAge: 0 })
  return response
}
