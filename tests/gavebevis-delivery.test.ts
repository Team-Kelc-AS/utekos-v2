import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, PageSizes } from "pdf-lib";
import { runDelivery } from "../src/lib/gavebevis/delivery";
import { designs, type Design } from "../src/lib/gavebevis/design";
import { printableProof } from "../src/lib/gavebevis/print";
import { GET } from "../src/app/api/cron/gavebevis/route";

test("all designs print one A4 page, repeatable for retries", async () => {
  for (const key of Object.keys(designs) as Design[]) {
    const data = await printableProof(key, false);
    const pdf = await PDFDocument.load(Buffer.from(data, "base64"));
    assert.equal(pdf.getPageCount(), 1);
    const { width, height } = pdf.getPage(0).getSize();
    assert.deepEqual([width, height], PageSizes.A4);
    if (key === "smaragd")
      assert.ok(data === (await printableProof(key, false)));
  }
});

test("only paid opted-in TechDown purchases mail the buyer once", async (t) => {
  assert.equal((await GET(new Request("https://example.org"))).status, 401);
  const env = process.env;
  process.env = {
    NODE_ENV: "test",
    SHOPIFY_STORE_DOMAIN: "example.org",
    SHOPIFY_ADMIN_API_TOKEN: "test",
    RESEND_API_KEY: "test",
  };
  t.after(() => {
    process.env = env;
  });
  const order = {
    id: "gid://shopify/Order/123",
    email: "buyer@example.org",
    test: false,
    cancelledAt: null,
    displayFinancialStatus: "PAID",
    metafield: null as null | { value: string },
    customAttributes: [{ key: "utekos_gavebevis_v1", value: "fjord" }],
    lineItems: {
      nodes: [
        {
          currentQuantity: 1,
          product: { id: "gid://shopify/Product/9240112693496" },
        },
      ],
      pageInfo: { hasNextPage: false },
    },
  };
  let sends = 0;
  const keys = new Set();
  t.mock.method(globalThis, "fetch", async (url: string, opt: RequestInit) => {
    const b = JSON.parse(String(opt.body));
    if (url === "https://api.resend.com/emails") {
      assert.deepEqual(b.to, [order.email]);
      assert.equal(b.attachments[0].filename, "Utekos-Gavebevis.pdf");
      keys.add(new Headers(opt.headers).get("Idempotency-Key"));
      if (++sends === 1) return new Response(null, { status: 503 });
      return Response.json({ id: "sent" });
    }
    if (b.query.includes("ProofCandidates"))
      return Response.json({
        data: {
          orders: {
            pageInfo: { hasNextPage: false },
            nodes: [
              { ...order, test: true },
              { ...order, cancelledAt: "today" },
              { ...order, displayFinancialStatus: "PENDING" },
              { ...order, customAttributes: [] },
              {
                ...order,
                customAttributes: [
                  { key: "utekos_gavebevis_v1", value: "../x" },
                ],
              },
              { ...order, id: "gift" },
              order,
            ],
          },
        },
      });
    if (b.query.includes("ProofOrder"))
      return Response.json({
        data: {
          order:
            b.variables.id === "gift"
              ? {
                  ...order,
                  lineItems: {
                    ...order.lineItems,
                    nodes: [
                      {
                        currentQuantity: 1,
                        product: { id: "gid://shopify/Product/10299245494520" },
                      },
                    ],
                  },
                }
              : order,
        },
      });
    assert.equal(b.variables.input.value, "sent");
    order.metafield = { value: "sent" };
    return Response.json({ data: { metafieldsSet: { userErrors: [] } } });
  });
  assert.deepEqual(await runDelivery(), { sent: 0, failed: 1 });
  assert.deepEqual(await runDelivery(), { sent: 1, failed: 0 });
  assert.deepEqual(await runDelivery(), { sent: 0, failed: 0 });
  assert.equal(sends, 2);
  assert.deepEqual([...keys], ["utekos-gavebevis-v1-123"]);
});
