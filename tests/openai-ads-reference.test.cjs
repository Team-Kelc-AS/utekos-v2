/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict')
const path = require('node:path')
const test = require('node:test')
const { build } = require('esbuild')
const { chromium } = require('playwright')

const root = path.resolve(__dirname, '..')

async function bundle(environment = 'production') {
  const result = await build({
    stdin: {
      contents: "export { captureOpenAiAdsReference } from './src/lib/tracking/openAiAdsReference';",
      resolveDir: root
    },
    bundle: true, write: false, platform: 'browser', format: 'iife', globalName: 'uut',
    define: {
      'process.env.NEXT_PUBLIC_TRACKING_ENABLED': '"true"',
      'process.env.NEXT_PUBLIC_VERCEL_ENV': JSON.stringify(environment),
      'process.env.VERCEL_ENV': JSON.stringify(environment),
      'process.env': '{}'
    }
  })
  return result.outputFiles[0].text
}

test('every measured landing forwards one unchanged oppref without an ad-specific choice', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const posts = []
  let built = await bundle()
  await page.route('**/*', async route => {
    const request = route.request()
    const url = request.url()
    if (url === 'https://utekos.no/api/observability/openai-choice') {
      posts.push(request.postDataJSON())
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"reference":"stored"}' })
    }
    if (url === 'https://utekos.no/reference-fixture.js') {
      return route.fulfill({ contentType: 'text/javascript', body: built })
    }
    if (request.resourceType() === 'document') {
      return route.fulfill({ contentType: 'text/html', body: '<script src="/reference-fixture.js"></script>' })
    }
    return route.abort()
  })
  async function land(url) {
    await page.goto(url)
    await page.evaluate(() => uut.captureOpenAiAdsReference())
    await page.waitForTimeout(50)
  }
  await land('https://utekos.no/produkter/synthetic?fbclid=CaseSensitive')
  await land('https://utekos.no/produkter/synthetic?oppref=a&oppref=b')
  await land('https://utekos.no/konto?oppref=Private')
  assert.deepEqual(posts, [])
  await land('https://utekos.no/produkter/synthetic?oppref=Keep%2B+AbC=&fbclid=CaseSensitive')
  await land('https://utekos.no/produkter/synthetic?oppref=Keep%2B+AbC=')
  assert.deepEqual(posts, [{ version: 3, oppref: 'Keep%2B+AbC=' }])
  await land('https://utekos.no/?oppref=Second')
  assert.deepEqual(posts.at(-1), { version: 3, oppref: 'Second' })
  await page.context().addCookies([{ name: 'utekos_internal', value: '1', url: 'https://utekos.no/' }])
  await land('https://utekos.no/?oppref=Internal')
  await page.context().clearCookies()
  built = await bundle('preview')
  await land('https://utekos.no/?oppref=Preview')
  assert.equal(posts.length, 2)
})
