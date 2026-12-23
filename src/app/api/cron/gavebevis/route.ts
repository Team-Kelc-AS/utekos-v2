import { timingSafeEqual } from "node:crypto";
import { runDelivery } from "@/lib/gavebevis/delivery";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const token = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + secret);
  if (
    !secret ||
    token.length !== expected.length ||
    !timingSafeEqual(token, expected)
  ) {
    return new Response(null, { status: 401 });
  }
  try {
    const result = await runDelivery();
    return Response.json(result, {
      status: result.failed ? 503 : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    console.error("gavebevis.poll.failed");
    return new Response(null, { status: 503 });
  }
}
