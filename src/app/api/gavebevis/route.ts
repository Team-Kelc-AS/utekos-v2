import "server-only";

import {
  buildWalletPassText,
  isGavebevisRequestId,
  parseGavebevisInput,
} from "@/lib/gavebevis/gavebevis";

/**
 * Creates (or updates) the Google Wallet generic pass for a gavebevis.
 *
 * The browser never sees the backend issue secret. This route validates the
 * giver's text, then calls the trusted backend Wallet API
 * (`POST /api/internal/google/wallet`, action "pass") and returns only the
 * private Wallet links for this one proof.
 *
 * Required server environment (Vercel, utekos-v2):
 * - UTEKOS_WALLET_ISSUE_SECRET: same value as the backend's
 *   GOOGLE_WALLET_ISSUE_SECRET. Without it the route answers 503 and the
 *   page offers print only.
 * - UTEKOS_WALLET_BACKEND_ORIGIN: optional, defaults to
 *   https://backend.utekos.no (use http://localhost:<port> for local backend).
 */

const MAX_BODY_BYTES = 4096;
const saveUrlPattern = /^https:\/\/pay\.google\.com\/gp\/v\/save\/[\w-]+\.[\w-]+\.[\w-]+$/;

function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}

function backendOrigin(): string | null {
  const origin = (process.env.UTEKOS_WALLET_BACKEND_ORIGIN ?? "https://backend.utekos.no")
    .trim()
    .replace(/\/+$/, "");
  return /^https?:\/\/[^/]+$/.test(origin) ? origin : null;
}

export async function POST(request: Request) {
  const originHeader = request.headers.get("origin");
  if (originHeader) {
    try {
      if (new URL(originHeader).host !== new URL(request.url).host) {
        return reply({ error: "forbidden" }, 403);
      }
    } catch {
      return reply({ error: "forbidden" }, 403);
    }
  }
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json") {
    return reply({ error: "expected_json" }, 415);
  }
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return reply({ error: "too_large" }, 413);
  }
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return reply({ error: "invalid_request" }, 400);
  const { requestId, ...fields } = body as Record<string, unknown>;
  if (!isGavebevisRequestId(requestId)) return reply({ error: "invalid_request" }, 400);
  const parsed = parseGavebevisInput(fields);
  if (!parsed.ok) return reply({ error: "invalid_request", fields: parsed.errors }, 400);

  const secret = process.env.UTEKOS_WALLET_ISSUE_SECRET?.trim();
  const origin = backendOrigin();
  if (!secret || !origin) return reply({ error: "wallet_unavailable" }, 503);

  const { title, description } = buildWalletPassText(parsed.value);
  let response: Response;
  try {
    response = await fetch(`${origin}/api/internal/google/wallet`, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "pass",
        requestId: requestId.toLowerCase(),
        title,
        description,
        delivery: { channel: "web" },
      }),
    });
  } catch {
    return reply({ error: "wallet_unavailable" }, 502);
  }
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok || !payload || typeof payload !== "object") {
    console.error(`gavebevis: wallet backend answered ${response.status}`);
    return reply({ error: "wallet_unavailable" }, 502);
  }
  const walletUrlPattern = new RegExp(
    `^${origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/wallet#[A-Za-z0-9_-]{43}$`,
  );
  const { saveUrl, delivery } = payload as {
    saveUrl?: unknown;
    delivery?: { url?: unknown };
  };
  const walletUrl = delivery?.url;
  if (
    typeof saveUrl !== "string" ||
    !saveUrlPattern.test(saveUrl) ||
    typeof walletUrl !== "string" ||
    !walletUrlPattern.test(walletUrl)
  ) {
    console.error("gavebevis: wallet backend returned unexpected links");
    return reply({ error: "wallet_unavailable" }, 502);
  }
  return reply({ walletUrl, saveUrl });
}
