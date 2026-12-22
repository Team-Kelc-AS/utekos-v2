// Henter refresh token for Google Business Profile APIs via OAuth 2.0 loopback-flyt.
// Kjør innlogget som kontoen som er eier/forvalter av bedriftsprofilen.
// Krever GPC_BUSINESS_CLIENT_ID og GPC_BUSINESS_CLIENT_SECRET i .env.local
// (OAuth-klient i GCP-prosjektet som er godkjent for GBP API, se README i denne mappa).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const envFile = await readFile(path.join(root, '.env.local'), 'utf8').catch(() => '');
for (const line of envFile.split('\n')) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^"|"$/g, '');
}

const clientId = process.env.GPC_BUSINESS_CLIENT_ID;
const clientSecret = process.env.GPC_BUSINESS_CLIENT_SECRET;
const redirectUri = process.env.GPC_BUSINESS_REDIRECT_URI ?? 'http://127.0.0.1:8765/oauth2callback';
const scope = 'https://www.googleapis.com/auth/business.manage';

if (!clientId) {
  console.error('Mangler GPC_BUSINESS_CLIENT_ID i .env.local.');
  process.exit(1);
}

const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
authUrl.searchParams.set('client_id', clientId);
authUrl.searchParams.set('redirect_uri', redirectUri);
authUrl.searchParams.set('response_type', 'code');
authUrl.searchParams.set('scope', scope);
authUrl.searchParams.set('access_type', 'offline');
authUrl.searchParams.set('prompt', 'consent');

console.log('Åpne denne URL-en i nettleseren, innlogget som eier/forvalter av bedriftsprofilen:\n');
console.log(authUrl.toString(), '\n');

if (!clientSecret) {
  console.error('GPC_BUSINESS_CLIENT_SECRET mangler i .env.local, så koden kan ikke veksles inn ennå. Legg den inn og kjør på nytt.');
  process.exit(1);
}

const { port } = new URL(redirectUri);
const code = await new Promise((resolve, reject) => {
  const server = createServer((req, res) => {
    const url = new URL(req.url, redirectUri);
    const c = url.searchParams.get('code');
    const err = url.searchParams.get('error');
    res.writeHead(err || !c ? 400 : 200, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(err || !c ? `Innlogging feilet: ${err ?? 'mangler code'}` : 'Innlogget. Du kan lukke denne fanen.');
    server.close();
    if (c) resolve(c);
    else reject(new Error(err ?? 'Mangler code i callback'));
  });
  server.listen(Number(port), '127.0.0.1');
  setTimeout(() => reject(new Error('Tidsavbrudd: ingen callback innen 5 minutter')), 300_000).unref();
});

const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  }),
});
const tokens = await tokenRes.json();
if (!tokenRes.ok || !tokens.refresh_token) {
  console.error('Tokenveksling feilet:', JSON.stringify(tokens, null, 2));
  process.exit(1);
}

console.log('Refresh token mottatt. Lagre som GPC_BUSINESS_REFRESH_TOKEN i .env.local og i Vercel (Production):\n');
console.log(tokens.refresh_token);
