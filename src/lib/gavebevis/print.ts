import { readFile } from "node:fs/promises";
import { PDFDocument, PageSizes, StandardFonts, rgb } from "pdf-lib";
import { designs, type Design } from "./design";

export async function printableProof(design: Design, stapper: boolean) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.setTitle("Utekos Gavebevis");
  const page = pdf.addPage(PageSizes.A4);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const art = await pdf.embedPng(
    await readFile(
      process.cwd() + "/public/images/gavebevis/gavebevis-" + design + ".png",
    ),
  );
  const logo = await pdf.embedPng(
    await readFile(process.cwd() + "/public/images/gavebevis/logo.png"),
  );
  const hex = parseInt(designs[design][1], 16);
  const ink = rgb(
    (hex >> 16) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
  );
  const x = (page.getWidth() - 432) / 2;
  page.drawRectangle({ x, y: 352, width: 432, height: 443, color: ink });
  page.drawImage(art, { x, y: 352, width: 432, height: 340 });
  page.drawImage(logo, { x: x + 85, y: 702, width: 262, height: 82 });
  const center = (text: string, y: number, size: number, face = font) =>
    page.drawText(text, {
      x: (page.getWidth() - face.widthOfTextAtSize(text, size)) / 2,
      y,
      size,
      font: face,
      color: ink,
    });
  center("En gave til deg", 300, 30, bold);
  center(
    stapper
      ? "Utekos TechDown™ og Stapper™ er bestilt til deg."
      : "En Utekos TechDown™ er bestilt til deg.",
    264,
    15,
  );
  for (const [index, label] of ["Til", "Fra", "Hilsen", ""].entries()) {
    const y = 212 - index * 42;
    page.drawText(label, { x, y, font, size: 13, color: ink });
    page.drawLine({
      start: { x: x + (label ? 50 : 0), y: y - 3 },
      end: { x: x + 432, y: y - 3 },
      color: ink,
      opacity: 0.4,
      thickness: 0.7,
    });
  }
  center(
    "Gaven er allerede bestilt. Du trenger ikke å løse inn gavebeviset.",
    42,
    10,
  );
  return Buffer.from(await pdf.save()).toString("base64");
}
