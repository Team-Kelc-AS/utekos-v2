import { timingSafeEqual } from "node:crypto";
import { syncCatalog } from "@/lib/ai-catalog/syncCatalog";

export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const token = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || token.length !== expected.length || !timingSafeEqual(token, expected)) {
    return new Response(null, { status: 401 });
  }
  try {
    return Response.json(await syncCatalog(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Catalog synchronization failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "catalog_sync_failed" }, { status: 503 });
  }
}
