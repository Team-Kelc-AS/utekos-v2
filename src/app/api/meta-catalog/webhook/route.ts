import { receiveCatalogWebhook, verifyCatalogWebhook } from "@/lib/meta-catalog/webhook";

export function GET(request: Request) {
  return verifyCatalogWebhook(request, {
    verifyToken: process.env.META_CATALOG_WEBHOOK_VERIFY_TOKEN,
  });
}

export function POST(request: Request) {
  return receiveCatalogWebhook(request, {
    appSecret: process.env.META_APP_SECRET,
    appId: process.env.META_APP_ID,
  });
}
