// Slår opp offentlig Google-profilinfo og Place ID via Places API (New).
// Krever ingen GBP-godkjenning eller OAuth: bruker GOOGLE_MAPS_KEY fra .env.local.
// Gir kun offentlige data (adresse, rating, antall omtaler, nettside, status).
// Bruk: node scripts/google-business/place-lookup.mjs [søketekst]
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const envFile = await readFile(path.join(root, '.env.local'), 'utf8').catch(() => '');
for (const line of envFile.split('\n')) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^"|"$/g, '');
}

const apiKey = process.env.GOOGLE_PLACES_API_KEY ?? process.env.GOOGLE_MAPS_KEY;
if (!apiKey) {
  console.error('Mangler GOOGLE_PLACES_API_KEY (eller GOOGLE_MAPS_KEY) i .env.local.');
  process.exit(1);
}

const arg = process.argv[2];
const placeId = arg?.startsWith('ChIJ') ? arg : !arg ? process.env.GOOGLE_BUSINESS_PLACE_ID : null;
const fieldMask =
  'id,displayName,formattedAddress,websiteUri,rating,userRatingCount,businessStatus,googleMapsUri,internationalPhoneNumber,regularOpeningHours';

function printPlace(p) {
  console.log(
    `${p.id} | ${p.displayName?.text ?? ''} | ${p.formattedAddress ?? ''} | ${p.websiteUri ?? 'ingen nettside'} | rating ${p.rating ?? '-'} (${p.userRatingCount ?? 0} omtaler) | ${p.businessStatus ?? ''} | ${p.googleMapsUri ?? ''}`,
  );
}

if (placeId) {
  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=nb&regionCode=NO`, {
    headers: { 'x-goog-api-key': apiKey, 'x-goog-fieldmask': fieldMask },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Places API feilet med HTTP ${res.status}:`, JSON.stringify(data, null, 2));
    process.exit(1);
  }
  printPlace(data);
  process.exit(0);
}

const query = arg ?? 'Utekos';
const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-goog-api-key': apiKey,
    'x-goog-fieldmask': fieldMask.split(',').map((f) => `places.${f}`).join(','),
  },
  body: JSON.stringify({ textQuery: query, languageCode: 'nb', regionCode: 'NO', pageSize: 5 }),
});
const data = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`Places API feilet med HTTP ${res.status}:`, JSON.stringify(data, null, 2));
  process.exit(1);
}
for (const p of data.places ?? []) printPlace(p);
if (!data.places?.length) console.log('Ingen treff.');
