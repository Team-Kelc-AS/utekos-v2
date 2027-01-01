import { once } from 'node:events';
import { createServer } from 'node:http';
import { validateSitemap } from './validate-sitemap.mjs';

async function check(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(45000) });
  const type = response.headers.get('content-type') ?? '';
  if (response.status !== 200 || !/^application\/xml(?:;|$)/i.test(type)) {
    throw new Error(`Expected HTTP 200 application/xml for sitemap, got ${response.status} ${type}`);
  }
  const xml = await response.text();
  await validateSitemap(xml);
  console.log('Sitemap XSD passed (sitemap, image, video):', Buffer.byteLength(xml), 'bytes');
}

// The sitemap is dynamic. Exercise the compiled route with this build's own
// configuration, before Vercel can assign any deployment aliases.
if (process.argv[2]) {
  await check(new URL(process.argv[2]));
} else {
  const { default: next } = await import('next');
  const app = next({ dev: false, hostname: '127.0.0.1' });
  const server = createServer(app.getRequestHandler());
  try {
    await app.prepare();
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    await check(`http://127.0.0.1:${server.address().port}/sitemap.xml`);
  } finally {
    server.close();
    await app.close();
  }
}
