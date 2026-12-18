import test from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import {
  isMetaInAppBrowser,
  metaClickHandoffHref,
  metaClickHandoffRedirect,
  searchWithoutMetaClickHandoff,
  withoutMetaClickHandoff
} from '../src/lib/analytics/metaClickHandoff'

const fbclid = 'IwY2xjawVxW1Z-Case_Sensitive_aem_k19C'
const facebook = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24A446 [FBAN/FBIOS;FBAV/503.0.0.56.104;FBDV/iPhone14,8;FBMD/iPhone;FBSN/iOS;IABMV/1]'
const instagram = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24B156 Instagram 458.0.0.33.128 (iPhone18,3; iOS 27_2_1; nb_NO; nb; scale=3.00; 1206x2622; IABMV/1; 1131889781) Safari/604.1'
const safari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1'

test('recognises Facebook and Instagram in-app browsers only', () => {
  assert.equal(isMetaInAppBrowser(facebook), true)
  assert.equal(isMetaInAppBrowser(instagram), true)
  assert.equal(isMetaInAppBrowser(safari), false)
  assert.equal(isMetaInAppBrowser(undefined), false)
})

test('in-app pages without fbclid keep the click as utk_fbclid', () => {
  assert.equal(
    metaClickHandoffHref({ fbclid, href: 'https://utekos.no/produkter/techdown?farge=svart#info', userAgent: facebook }),
    `https://utekos.no/produkter/techdown?farge=svart&utk_fbclid=${fbclid}#info`
  )
  assert.equal(
    metaClickHandoffHref({ fbclid, href: 'https://utekos.no/', userAgent: instagram }),
    `https://utekos.no/?utk_fbclid=${fbclid}`
  )
})

test('no handoff outside the in-app browser, on the landing URL, or twice', () => {
  assert.equal(metaClickHandoffHref({ fbclid, href: 'https://utekos.no/', userAgent: safari }), null)
  assert.equal(metaClickHandoffHref({ fbclid, href: `https://utekos.no/?fbclid=${fbclid}`, userAgent: facebook }), null)
  assert.equal(metaClickHandoffHref({ fbclid, href: `https://utekos.no/?utk_fbclid=${fbclid}`, userAgent: facebook }), null)
  assert.equal(metaClickHandoffHref({ fbclid: undefined, href: 'https://utekos.no/', userAgent: facebook }), null)
  assert.equal(
    metaClickHandoffHref({ fbclid, href: 'https://utekos.no/?utk_fbclid=older', userAgent: facebook }),
    `https://utekos.no/?utk_fbclid=${fbclid}`
  )
})

test('tracking URLs never contain the handoff key and keep other bytes', () => {
  assert.equal(
    withoutMetaClickHandoff(`https://utekos.no/a?utm_source=facebook&utk_fbclid=${fbclid}&x=%2F#h`),
    'https://utekos.no/a?utm_source=facebook&x=%2F#h'
  )
  assert.equal(withoutMetaClickHandoff(`https://utekos.no/?utk_fbclid=${fbclid}`), 'https://utekos.no/')
  assert.equal(withoutMetaClickHandoff('https://utekos.no/?a=1'), 'https://utekos.no/?a=1')
  assert.equal(searchWithoutMetaClickHandoff(`farge=svart&utk_fbclid=${fbclid}`), 'farge=svart')
  assert.equal(searchWithoutMetaClickHandoff('farge=svart'), 'farge=svart')
})

test('another browser is redirected to the original fbclid with a handoff marker', () => {
  const target = metaClickHandoffRedirect(
    new URL(`https://utekos.no/produkter/techdown?farge=svart&utk_fbclid=${fbclid}`),
    safari
  )
  assert.equal(target?.href, `https://utekos.no/produkter/techdown?farge=svart&fbclid=${fbclid}&utk_handoff=1`)
})

test('the redirect never overrides a real fbclid and ignores the in-app browser', () => {
  assert.equal(
    metaClickHandoffRedirect(new URL(`https://utekos.no/?fbclid=new&utk_fbclid=${fbclid}`), safari)?.href,
    'https://utekos.no/?fbclid=new'
  )
  assert.equal(metaClickHandoffRedirect(new URL(`https://utekos.no/?utk_fbclid=${fbclid}`), facebook), null)
  assert.equal(metaClickHandoffRedirect(new URL('https://utekos.no/?a=1'), safari), null)
  assert.equal(
    metaClickHandoffRedirect(new URL('https://utekos.no/?utk_fbclid='), safari)?.href,
    'https://utekos.no/'
  )
})

test('the proxy restores the click on a document request from Safari', async () => {
  const { proxy } = await import('../src/proxy')
  const response = await proxy(new NextRequest(`https://utekos.no/?utk_fbclid=${fbclid}`, {
    headers: {
      accept: 'text/html',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'user-agent': safari
    }
  }))
  assert.equal(response.status, 307)
  assert.equal(response.headers.get('location'), `https://utekos.no/?fbclid=${fbclid}&utk_handoff=1`)
  assert.match(response.headers.get('cache-control') ?? '', /no-store/)
})

test('handoff preserves original click timestamp across IAB to Safari transition', async () => {
  const clickAtMs = Date.now() - 10 * 60 * 1000
  const inAppUrl = metaClickHandoffHref({
    fbclid,
    fbcCreatedAtMs: clickAtMs,
    href: 'https://utekos.no/produkter/techdown?farge=svart#info',
    userAgent: instagram
  })
  assert.equal(
    inAppUrl,
    `https://utekos.no/produkter/techdown?farge=svart&utk_fbclid=${fbclid}&utk_fbc_ts=${clickAtMs}#info`
  )
  assert.equal(
    withoutMetaClickHandoff(inAppUrl!),
    'https://utekos.no/produkter/techdown?farge=svart#info'
  )
  assert.equal(
    searchWithoutMetaClickHandoff(`farge=svart&utk_fbclid=${fbclid}&utk_fbc_ts=${clickAtMs}`),
    'farge=svart'
  )
  const redirectTarget = metaClickHandoffRedirect(new URL(inAppUrl!), safari)
  assert.equal(
    redirectTarget?.href,
    `https://utekos.no/produkter/techdown?farge=svart&fbclid=${fbclid}&utk_handoff=1&utk_fbc_ts=${clickAtMs}#info`
  )

  const saved = {
    enabled: process.env.NEXT_PUBLIC_TRACKING_ENABLED,
    publicEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
    serverEnv: process.env.VERCEL_ENV
  }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    process.env.NEXT_PUBLIC_VERCEL_ENV = 'production'
    process.env.VERCEL_ENV = 'production'
    const { proxy } = await import('../src/proxy')
    const safariLanding = metaClickHandoffRedirect(
      new URL(`https://utekos.no/produkter?utk_fbclid=${fbclid}&utk_fbc_ts=${clickAtMs}`),
      safari
    )
    assert.equal(
      safariLanding?.href,
      `https://utekos.no/produkter?fbclid=${fbclid}&utk_handoff=1&utk_fbc_ts=${clickAtMs}`
    )
    const landed = await proxy(new NextRequest(safariLanding!.href, {
      headers: {
        accept: 'text/html',
        'sec-fetch-dest': 'document',
        'sec-fetch-mode': 'navigate',
        'user-agent': safari
      }
    }))
    const restoredFbc = landed.cookies.get('_fbc')?.value ?? ''
    assert.match(restoredFbc, new RegExp(`^fb\\.1\\.${clickAtMs}\\.${fbclid}(?:\\.|$)`))
  } finally {
    for (const [key, value] of Object.entries({
      NEXT_PUBLIC_TRACKING_ENABLED: saved.enabled,
      NEXT_PUBLIC_VERCEL_ENV: saved.publicEnv,
      VERCEL_ENV: saved.serverEnv
    })) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})
