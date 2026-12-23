import { isDesign } from "./design";
import { printableProof } from "./print";

const marker = 'metafield(namespace:"utekos", key:"gavebevis_sent_v1"){value}';
type Order = {
  id: string;
  test: boolean;
  cancelledAt: string | null;
  displayFinancialStatus: string;
  customAttributes: { key: string; value: string }[];
  metafield: { value: string } | null;
};
type Detail = Order & {
  email: string | null;
  lineItems: {
    nodes: { currentQuantity: number; product: { id: string } | null }[];
    pageInfo: { hasNextPage: boolean };
  };
};

async function admin<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(
    /^https?:\/\//,
    "",
  ).replace(/\/$/, "");
  const token = process.env.SHOPIFY_ADMIN_API_TOKEN;
  if (!domain || !token) throw Error("config");
  const response = await fetch(
    `https://${domain}/admin/api/2026-10/graphql.json`,
    {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({ query, variables }),
    },
  );
  if (!response.ok) throw Error("admin_http");
  const result = await response.json();
  if (!result.data || result.errors?.length) throw Error("admin_graphql");
  return result.data;
}

const fields = `id test cancelledAt displayFinancialStatus customAttributes{key value} ${marker}`;
function selected(order: Order) {
  if (
    order.test ||
    order.cancelledAt ||
    order.displayFinancialStatus !== "PAID" ||
    order.metafield
  )
    return;
  const design = order.customAttributes.find(
    (a) => a.key === "utekos_gavebevis_v1",
  )?.value;
  if (isDesign(design)) return design;
}

export async function deliver(id: string) {
  const { order } = await admin<{ order: Detail | null }>(
    `query ProofOrder($id:ID!){
    order(id:$id){${fields} email lineItems(first:250){nodes{currentQuantity product{id}} pageInfo{hasNextPage}}}
  }`,
    { id },
  );
  if (!order) throw Error("missing_order");
  const design = selected(order);
  if (!design) return false;
  if (order.lineItems.pageInfo.hasNextPage) throw Error("oversized_order");
  const has = (product: string) =>
    order.lineItems.nodes.some(
      (line) =>
        line.currentQuantity > 0 &&
        line.product?.id === "gid://shopify/Product/" + product,
    );
  if (!has("9240112693496")) return false;
  if (!order.email) throw Error("missing_email");
  const key =
    process.env.RESEND_HEADLESS_API_KEY_RESEND_API_KEY ||
    process.env.RESEND_API_KEY;
  if (!key) throw Error("config");
  const content = await printableProof(design, has("7710325899512"));
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      "Idempotency-Key": "utekos-gavebevis-v1-" + id.split("/").pop(),
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || "Utekos <kundeservice@utekos.no>",
      to: [order.email],
      subject: "Her er gavebeviset ditt fra Utekos",
      text: "Takk for bestillingen!\n\nSkriv ut vedlegget på et A4-ark, fyll inn navn og en personlig hilsen og gi det til den du vil glede. Gaven er allerede bestilt. Gavebeviset har ingen saldo og trenger ikke å løses inn.\n\nHilsen Utekos",
      attachments: [{ filename: "Utekos-Gavebevis.pdf", content }],
    }),
  });
  if (!response.ok) throw Error("resend_" + response.status);
  const { id: receipt } = await response.json();
  if (!receipt) throw Error("resend_receipt");
  const result = await admin<{ metafieldsSet: { userErrors: unknown[] } }>(
    `mutation RecordProof($input:MetafieldsSetInput!){
    metafieldsSet(metafields:[$input]){userErrors{code}}
  }`,
    {
      input: {
        ownerId: id,
        namespace: "utekos",
        key: "gavebevis_sent_v1",
        type: "single_line_text_field",
        value: receipt,
        compareDigest: null,
      },
    },
  );
  if (result.metafieldsSet.userErrors.length) throw Error("marker");
  return true;
}

export async function runDelivery() {
  let after: string | null = null;
  let sent = 0,
    failed = 0;
  // Revisit recent payments on each run. Read email only for opted-in orders.
  const filter =
    "financial_status:paid AND updated_at:>='" +
    new Date(Date.now() - 12 * 3600000).toISOString() +
    "'";
  do {
    const page: {
      nodes: Order[];
      pageInfo: { hasNextPage: boolean; endCursor: string | null };
    } = (
      await admin<{
        orders: {
          nodes: Order[];
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
        };
      }>(
        `query ProofCandidates($filter:String!,$after:String){
        orders(first:100,query:$filter,after:$after,sortKey:UPDATED_AT){nodes{${fields}} pageInfo{hasNextPage endCursor}}
      }`,
        { filter, after },
      )
    ).orders;
    for (const order of page.nodes) {
      if (!selected(order)) continue;
      try {
        if (await deliver(order.id)) sent++;
      } catch (error) {
        failed++;
        console.error(
          "gavebevis.delivery",
          error instanceof Error &&
            /^(marker|missing_email|oversized_order|config|resend_\d+|admin_graphql)$/.test(
              error.message,
            )
            ? error.message
            : "failed",
        );
      }
    }
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after);
  return { sent, failed };
}
