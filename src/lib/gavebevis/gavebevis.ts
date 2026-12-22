/**
 * Gavebevis contract shared by the interactive page, the print view and the
 * Google Wallet pass. Pure and dependency-free so it can be unit tested and
 * reused on both sides of the server boundary.
 *
 * A gavebevis is the printable proof a giver hands over when the physical
 * product has been ordered and is on its way. It carries no money value and
 * must never be confused with a gavekort (gift card).
 */

export const GAVEBEVIS_LIMITS = {
  recipient: 40,
  sender: 40,
  message: 180,
  orderNumber: 30,
  /** Backend Wallet contract: title max 60, description max 500. */
  walletTitle: 60,
  walletDescription: 500,
} as const;

export type GavebevisProductId = "utekos-techdown" | "utekos-stapper";

export interface GavebevisProduct {
  id: GavebevisProductId;
  /** Canonical product name (see lib/catalog/productTitle.ts). */
  name: string;
  /** Short name used on the proof itself, mirroring the Apple template. */
  shortName: string;
  /** Product page on utekos.no. */
  path: string;
  /** Existing product photography in /public. */
  image: { src: string; alt: string };
  giftLine: string;
}

export const GAVEBEVIS_PRODUCTS: readonly GavebevisProduct[] = [
  {
    id: "utekos-techdown",
    name: "Utekos TechDown™",
    shortName: "TechDown™",
    path: "/produkter/utekos-techdown",
    image: {
      src: "/images/gaveguide/techdown-christmas-portrait-v3.webp",
      alt: "Modell i Utekos TechDown™",
    },
    giftLine: "Én Utekos TechDown™ er bestilt og på vei til deg.",
  },
  {
    id: "utekos-stapper",
    name: "Utekos Stapper™",
    shortName: "Stapper™",
    path: "/produkter/utekos-stapper",
    image: {
      src: "/images/products/Stapper-1000x1500.jpg",
      alt: "Utekos Stapper™ kompresjonsbag",
    },
    giftLine: "Én Utekos Stapper™ er bestilt og på vei til deg.",
  },
];

export function gavebevisProduct(id: unknown): GavebevisProduct | null {
  return GAVEBEVIS_PRODUCTS.find((product) => product.id === id) ?? null;
}

export interface GavebevisInput {
  productId: GavebevisProductId;
  recipient: string;
  sender: string;
  message: string;
  orderNumber: string;
}

export type GavebevisParseResult =
  | { ok: true; value: GavebevisInput }
  | { ok: false; errors: Partial<Record<keyof GavebevisInput | "form", string>> };

const requestIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isGavebevisRequestId(value: unknown): value is string {
  return typeof value === "string" && requestIdPattern.test(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

/** Message keeps line breaks from the giver, but never runs away. */
function messageText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .trim();
}

export function parseGavebevisInput(input: unknown): GavebevisParseResult {
  if (!input || typeof input !== "object") {
    return { ok: false, errors: { form: "Skjemaet er tomt." } };
  }
  const raw = input as Record<string, unknown>;
  const product = gavebevisProduct(raw.productId);
  const value: GavebevisInput = {
    productId: product?.id ?? "utekos-techdown",
    recipient: text(raw.recipient),
    sender: text(raw.sender),
    message: messageText(raw.message),
    orderNumber: text(raw.orderNumber).toUpperCase(),
  };
  const errors: Partial<Record<keyof GavebevisInput, string>> = {};
  if (!product) errors.productId = "Velg hvilket produkt gaven er.";
  if (!value.recipient) errors.recipient = "Skriv hvem gaven er til.";
  if (value.recipient.length > GAVEBEVIS_LIMITS.recipient)
    errors.recipient = `Maks ${GAVEBEVIS_LIMITS.recipient} tegn.`;
  if (!value.sender) errors.sender = "Skriv hvem gaven er fra.";
  if (value.sender.length > GAVEBEVIS_LIMITS.sender)
    errors.sender = `Maks ${GAVEBEVIS_LIMITS.sender} tegn.`;
  if (value.message.length > GAVEBEVIS_LIMITS.message)
    errors.message = `Hilsenen kan være maks ${GAVEBEVIS_LIMITS.message} tegn.`;
  if (value.orderNumber.length > GAVEBEVIS_LIMITS.orderNumber)
    errors.orderNumber = `Maks ${GAVEBEVIS_LIMITS.orderNumber} tegn.`;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

const EXCHANGE_LINE =
  "Størrelse og farge kan byttes. Se utekos.no/frakt-og-retur eller kontakt kundeservice@utekos.no.";

/**
 * Text for the Google Wallet generic pass (`action: "pass"` in the backend).
 * The backend contract caps the title at 60 characters and the description at
 * 500, so the personal message is shortened first and optional lines are
 * dropped before anything the recipient needs in order to use the proof.
 */
export function buildWalletPassText(value: GavebevisInput): {
  title: string;
  description: string;
} {
  const product = gavebevisProduct(value.productId) ?? GAVEBEVIS_PRODUCTS[0];
  const title = `Gavebevis · ${product.name.replace(/^Utekos /, "")}`.slice(
    0,
    GAVEBEVIS_LIMITS.walletTitle,
  );
  const fixed = [
    `Til: ${value.recipient}`,
    `Fra: ${value.sender}`,
    "",
    `Din gave: ${product.giftLine}`,
    ...(value.orderNumber ? [`Ordrenummer: ${value.orderNumber}`] : []),
    EXCHANGE_LINE,
  ];
  const assemble = (message: string) =>
    [...fixed.slice(0, 3), ...(message ? [message, ""] : []), ...fixed.slice(3)].join("\n");
  let description = assemble(value.message);
  if (description.length > GAVEBEVIS_LIMITS.walletDescription && value.message) {
    const overflow = description.length - GAVEBEVIS_LIMITS.walletDescription;
    description = assemble(value.message.slice(0, Math.max(0, value.message.length - overflow - 1)).trim());
  }
  if (description.length > GAVEBEVIS_LIMITS.walletDescription) {
    description = assemble("");
  }
  return { title, description: description.slice(0, GAVEBEVIS_LIMITS.walletDescription) };
}

/** Lines shown on the printed proof, in reading order. */
export function gavebevisPrintLines(value: GavebevisInput) {
  const product = gavebevisProduct(value.productId) ?? GAVEBEVIS_PRODUCTS[0];
  return {
    product,
    recipient: value.recipient || "Mottakeren",
    sender: value.sender || "Giveren",
    message: value.message,
    orderNumber: value.orderNumber,
    exchangeLine: EXCHANGE_LINE,
  };
}
