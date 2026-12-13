/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict')
const { test } = require('node:test')
const { build } = require('esbuild')
const { chromium, webkit } = require('playwright')

async function fixture() {
  const result = await build({
    stdin: {
      contents: "import React from 'react'; import { createRoot } from 'react-dom/client'; import Choice from './src/lib/tracking/OpenAiAdsChoice'; createRoot(document.querySelector('footer')).render(React.createElement(Choice))",
      resolveDir: process.cwd()
    },
    bundle: true, write: false, platform: 'browser', jsx: 'automatic', outfile: 'app.js',
    define: {
      'process.env.NEXT_PUBLIC_TRACKING_QA_ENABLED': '"false"',
      'process.env.NEXT_PUBLIC_TRACKING_ENABLED': '"true"',
      'process.env.NEXT_PUBLIC_OPENAI_ADS_CHOICE_ENABLED': '"true"',
      'process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED': '"true"',
      'process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID': '"synthetic-pixel"',
      'process.env.NEXT_PUBLIC_VERCEL_ENV': '"production"',
      'process.env.VERCEL_ENV': '"production"'
    }
  })
  return result.outputFiles
}

for (const [browser, width] of [[chromium, 1440], [webkit, 390]]) {
  test('OpenAI ad-only consent at width ' + width, async t => {
    const files = await fixture()
    const engine = await browser.launch()
    t.after(() => engine.close())
    const page = await engine.newPage({ viewport: { width, height: 800 } })
    page.setDefaultTimeout(5000)
    const submissions = []
    await page.route('**/*', async route => {
      const req = route.request()
      if (req.url() === 'https://utekos.no/api/observability/openai-choice') {
        const data = req.postDataJSON()
        submissions.push(data)
        const choice = data.decision === 'granted' ? 'yes' : 'no'
        if (choice === 'yes') await page.context().addCookies([{
          name: '__Host-utekos_oa_pixel', value: Date.now() + '.' + crypto.randomUUID(), url: 'https://utekos.no/', secure: true
        }])
        return route.fulfill({ status: 200, headers: {
          'Set-Cookie': '__Host-utekos_oa_choice=' + choice + '; Secure; Path=/; SameSite=Lax'
        }, body: JSON.stringify({ decision: data.decision }) })
      }
      if (req.resourceType() !== 'document') return route.abort()
      return route.fulfill({ contentType: 'text/html', body: '<html lang="no"><body><footer></footer></body></html>' })
    })
    async function render(suffix) {
      await page.goto('https://utekos.no/produkter/test' + suffix)
      for (const file of files) {
        if (file.path.endsWith('css')) await page.addStyleTag({ content: file.text })
        else await page.addScriptTag({ content: file.text })
      }
      await page.waitForTimeout(100)
    }
    await render('?fbclid=CaseSensitive')
    assert.equal(await page.locator('aside').count(), 0)
    await render('?oppref=Keep%2B+AbC=&fbclid=CaseSensitive')
    const notice = page.locator('aside')
    await notice.waitFor()
    assert.equal(submissions.length, 0)
    const box = await notice.boundingBox()
    assert.ok(box.x >= 0 && box.width + box.x <= width && box.y >= 0)
    await page.getByText('Nei takk').click()
    await page.getByText('Endre valg for OpenAI-måling').click()
    await page.getByText('Ja, tillat').click()
    await page.getByRole('button', { name: /Trekk tilbake/ }).click()
    await page.getByText('Endre valg for OpenAI-måling').waitFor()
    assert.deepEqual(submissions, [
      { version: 2, decision: 'denied' },
      { version: 2, decision: 'granted', oppref: 'Keep%2B+AbC=' },
      { version: 2, decision: 'denied' }
    ])
  })
}
