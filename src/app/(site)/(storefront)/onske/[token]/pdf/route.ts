import type { NextRequest } from "next/server";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { cardScanUrl, renderWishCard } from "@/lib/wish/card";
import { loadWish } from "@/lib/wish/load";
import { wishCardFileName, wishShareTitle } from "@/lib/wish/shared";

// A5 portrait in PDF points (148 × 210 mm at 72 pt per inch).
const A5 = { width: 419.53, height: 595.28 } as const;

// The printable card: the A5 artwork at 300 dpi on one page, and the whole
// page links to the gift page for anyone who opens the PDF on a screen.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const loaded = await loadWish(token);
  if (!loaded) {
    return new Response("Fant ikke ønsket.", {
      status: 404,
      headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
    });
  }
  const giftUrl = cardScanUrl(request.nextUrl.origin, loaded, "pdf");
  const artwork = await renderWishCard(loaded, "print", giftUrl);

  const pdf = await PDFDocument.create();
  const title = wishShareTitle(loaded.wish.name);
  pdf.setTitle(`${title} – ${loaded.title}`);
  pdf.setAuthor("Utekos");
  pdf.setSubject(loaded.variantLabel ? `${loaded.title}, ${loaded.variantLabel}` : loaded.title);
  pdf.setCreator("utekos.no");
  pdf.setLanguage("nb-NO");

  const png = await pdf.embedPng(new Uint8Array(await artwork.arrayBuffer()));
  const page = pdf.addPage([A5.width, A5.height]);
  page.drawImage(png, { x: 0, y: 0, width: A5.width, height: A5.height });

  const link = pdf.context.register(
    pdf.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [0, 0, A5.width, A5.height],
      Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: PDFString.of(giftUrl) },
    }),
  );
  page.node.set(PDFName.of("Annots"), pdf.context.obj([link]));

  const bytes = await pdf.save();
  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${wishCardFileName(loaded.title)}.pdf"`,
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
      "X-Robots-Tag": "noindex",
    },
  });
}
