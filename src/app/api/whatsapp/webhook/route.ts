import { metric } from "@vercel/functions";
import {
  receiveWhatsAppWebhook,
  storeWhatsAppReceipts,
  verifyWhatsAppWebhook,
} from "@/lib/whatsapp/webhook";

export function GET(request: Request) {
  return verifyWhatsAppWebhook(request, {
    verifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
  });
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  const response = await receiveWhatsAppWebhook(
    request,
    { appSecret: process.env.WHATSAPP_APP_SECRET },
    storeWhatsAppReceipts,
  );
  const durationMs = Math.round(performance.now() - startedAt);
  const statusTag = { status: String(response.status) };
  try {
    metric("webhook.whatsapp.count", 1, statusTag);
    metric("webhook.whatsapp.duration_ms", durationMs, statusTag);
  } catch {
    // Safe no-op outside Vercel Function invocation context.
  }
  return response;
}
