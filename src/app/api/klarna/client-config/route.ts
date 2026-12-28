import { NextResponse } from "next/dist/server/web/spec-extension/response";
import { connection } from "next/dist/server/request/connection";
import { privateHeaders } from "@/lib/cart/request";
import { readPublicConfig } from "@/lib/klarna/server";

export async function GET() {
  await connection();
  try {
    const config = readPublicConfig();
    const networkPayments = process.env.VERCEL_ENV === 'production' && config.environment === 'production'
      && process.env.KLARNA_WEB_EXPRESS_V2_ENABLED === 'true';
    return NextResponse.json({ ...config, ...(process.env.KLARNA_NETWORK_ENABLED === 'true'
      ? { network: true, networkPayments } : {}) }, { headers: privateHeaders });
  } catch {
    return NextResponse.json(
      { error: "Klarna er midlertidig utilgjengelig." },
      { status: 503, headers: privateHeaders },
    );
  }
}
