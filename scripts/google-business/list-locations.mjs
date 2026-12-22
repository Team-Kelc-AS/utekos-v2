// Lister Google Business Profile-kontoer og lokasjoner med lagret refresh token.
// Krever GPC_BUSINESS_CLIENT_ID, GPC_BUSINESS_CLIENT_SECRET og
// GPC_BUSINESS_REFRESH_TOKEN i .env.local (se auth.mjs).
// Feilmeldinger fra Google skrives ut ordrett; 403/quota-feil betyr som regel
// at GCP-prosjektet ennå ikke er godkjent for GBP API (0 QPM).
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const envFile = await readFile(path.join(root, '.env.local'), 'utf8').catch(() => '');
for (const line of envFile.split('\n')) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^"|"$/g, '');
}

const { GPC_BUSINESS_CLIENT_ID: clientId, GPC_BUSINESS_CLIENT_SECRET: clientSecret, GPC_BUSINESS_REFRESH_TOKEN: refreshToken } = process.env;
if (!clientId || !clientSecret || !refreshToken) {
  console.error('Mangler GPC_BUSINESS_CLIENT_ID, GPC_BUSINESS_CLIENT_SECRET eller GPC_BUSINESS_REFRESH_TOKEN i .env.local. Kjør scripts/google-business/auth.mjs først.');
  process.exit(1);
}

const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  }),
});
const tokenData = await tokenRes.json();
if (!tokenRes.ok || !tokenData.access_token) {
  console.error('Fikk ikke access token:', JSON.stringify(tokenData, null, 2));
  process.exit(1);
}
const headers = { authorization: `Bearer ${tokenData.access_token}` };

async function getJson(url) {
  const res = await fetch(url, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`GET ${url} -> HTTP ${res.status}`);
    console.error(JSON.stringify(data, null, 2));
    process.exit(1);
  }
  return data;
}

const accountsData = await getJson('https://mybusinessaccountmanagement.googleapis.com/v1/accounts');
const accounts = accountsData.accounts ?? [];
console.log(`Fant ${accounts.length} konto(er):`);
for (const account of accounts) {
  console.log(`\n- ${account.name} (${account.accountName ?? 'uten navn'}, type: ${account.type ?? 'ukjent'})`);
  const readMask = 'name,title,storefrontAddress,websiteUri,metadata';
  const locationsData = await getJson(
    `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=${readMask}&pageSize=100`,
  );
  for (const loc of locationsData.locations ?? []) {
    console.log(`  * ${loc.name} | ${loc.title ?? ''} | ${loc.websiteUri ?? 'ingen nettside'} | placeId: ${loc.metadata?.placeId ?? 'ukjent'}`);
  }
}
