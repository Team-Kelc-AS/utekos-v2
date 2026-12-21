import { timingSafeEqual } from "node:crypto";
import { createMCPServer } from "@tanstack/ai-mcp/server";
import { createProductKnowledgeTools } from "@/lib/ai-catalog/mcpTools";

// Remote MCP server for OpenAI (Responses API / ChatGPT custom MCP server).
// Read-only product knowledge over ai_catalog; no SQL or database credentials
// are exposed. Fails closed in production when UTEKOS_MCP_SECRET is missing;
// set the same value as the Authorization bearer header on the MCP client.

export const maxDuration = 60;

const server = createMCPServer({
  name: "utekos-product-knowledge",
  version: "1.0.0",
  tools: createProductKnowledgeTools(),
  sessions: "stateless",
  onerror: () => {},
});

function authorized(request: Request): Response | null {
  const secret = process.env.UTEKOS_MCP_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "development") return null;
    return Response.json({ error: "mcp_unavailable" }, { status: 503 });
  }
  const token = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (token.length !== expected.length || !timingSafeEqual(token, expected)) {
    return new Response(null, { status: 401 });
  }
  return null;
}

async function handle(request: Request) {
  return authorized(request) ?? server.fetch(request);
}

export async function POST(request: Request) {
  return handle(request);
}

export async function GET(request: Request) {
  return handle(request);
}

export async function DELETE(request: Request) {
  return handle(request);
}
