import { productFacts, weightSummary } from "@/lib/product-card/catalogFacts";
import { categories, categorySlugs, listingPath } from "@/lib/catalog/categories";
import { knowledgeArticleList, knowledgeOverview } from "@/lib/knowledge/knowledgeArticles";
import { NBCC_PATH, nbccPage } from "@/lib/nbcc/content";
import {
  getProductPageContent,
  getProductPageDescriptionText,
  type ProductPageHandle,
} from "@/lib/products/content";
import { getProductSizeGuideContent } from "@/lib/products/getProductSizeGuideContent";
import { resolveProductSizeGuideFamily } from "@/lib/products/resolveProductSizeGuideFamily";
import { absoluteUrl, productPath } from "@/lib/seo/site";
import { SITE_DESCRIPTION, siteIdentity } from "@/lib/seo/siteIdentity";
import { supportPages } from "@/lib/seo/supportPages";

const ACTIVE_PRODUCT_HANDLES: readonly ProductPageHandle[] = [
  "utekos-techdown",
  "utekos-mikrofiber",
  "utekos-dun",
  "comfyrobe",
  "utekos-stapper",
];

function summarizeProductOneLine(handle: ProductPageHandle): string {
  switch (handle) {
    case "utekos-techdown":
      return "Flaggskip 3-i-1 varmeplagg (full lengde, oppfestet eller parkas) med Luméa™ ytterstoff og innerfôr i 100 % nylon (38 g/m²), hydrofobisk CloudWeave™ syntetisk dun (520–820 g fyllvekt, 1 300–1 600 g totalvekt) og YKK® Dual V-Zip™ for hytte, bobil, båt, terrasse og sidelinjen.";
    case "utekos-mikrofiber":
      return "Lett (1 000 g i Medium, 1 100 g i Large), hurtigtørkende og allergivennlig 3-i-1 varmeplagg i DuraLite™ 20D 380T ripstop nylon med DWR og flammehemming, 20D 380T nylon taffeta innerfôr og 140 g/m² syntetisk hulfiber for bålpanne, bobil, båt, hytte, jakt, isfiske og isbading.";
    case "utekos-dun":
      return "Varmeste 3-i-1 varmeplagg (1 300 g i Medium, 1 400 g i Large) med 90 % andedun / 10 % andefjær (650 fill power; 380 g fyll i Medium, 400 g i Large), 20D 380T downproof ripstop nylon med DWR og flammehemming, 20D 380T nylon innerfôr, Dual V-Zip™ og kompresjonspose for kalde kvelder på hytte, terrasse, glamping og tur.";
    case "comfyrobe":
      return "Vanntett og vindtett unisex skiftekåpe og helårsjakke (1 500 g i XS, 1 700 g i XL) med HydroGuard™-skall (8 000 mm vannsøyle, pustende PU-membran 3 000 g/m²/24t) og 250 g/m² SherpaCore™-fôr for isbad, båt, bobil og hverdag.";
    case "utekos-stapper":
      return "Lett kompresjonsbag (~100 g) med fire justerbare strammestropper som reduserer pakkvolum på varmeplagg, soveposer og klær med over 50 %.";
  }
}

export function buildLlmsTxt(): string {
  const lines: string[] = [
    `# ${siteIdentity.name}`,
    "",
    `> ${SITE_DESCRIPTION} Offisiell norsk nettbutikk drevet av ${siteIdentity.legalName} (org.nr. ${siteIdentity.organizationNumber}), Laksevåg/Bergen, Norge. Ordinær frakt i Norge: 99 kr under 999 kr, gratis fra 999 kr.`,
    "",
    "## Produkter",
    "",
  ];

  for (const handle of ACTIVE_PRODUCT_HANDLES) {
    if (!productFacts(handle)?.channels.llmsTxt) continue;
    const content = getProductPageContent(handle);
    if (!content) continue;
    const url = absoluteUrl(productPath(handle));
    lines.push(`- [${content.description.title}](${url}): ${summarizeProductOneLine(handle)}`);
  }

  lines.push(
    "",
    "## Kategorier og bruksområder",
    "",
    `- [Alle produkter](${absoluteUrl(listingPath("all"))}): Full oversikt over Utekos sitt aktive sortiment.`,
  );

  for (const slug of categorySlugs) {
    const category = categories[slug];
    lines.push(`- [${category.label}](${absoluteUrl(listingPath(slug))}): ${category.description}`);
  }

  lines.push(
    `- [${nbccPage.title}](${absoluteUrl(NBCC_PATH)}): ${nbccPage.description}`,
    "",
    "## Handlehjelp, frakt og vilkår",
    "",
    `- [${supportPages.sizeGuide.title}](${absoluteUrl(supportPages.sizeGuide.path)}): ${supportPages.sizeGuide.description}`,
    `- [${supportPages.shippingReturns.title}](${absoluteUrl(supportPages.shippingReturns.path)}): ${supportPages.shippingReturns.description}`,
    `- [${supportPages.maintenance.title}](${absoluteUrl(supportPages.maintenance.path)}): ${supportPages.maintenance.description}`,
    `- [${supportPages.about.title}](${absoluteUrl(supportPages.about.path)}): ${supportPages.about.description}`,
    `- [${supportPages.contact.title}](${absoluteUrl(supportPages.contact.path)}): ${supportPages.contact.description}`,
    "",
    "## Uteguiden (Kildebaserte fagartikler)",
    "",
    `- [${knowledgeOverview.title}](${absoluteUrl(knowledgeOverview.path)}): ${knowledgeOverview.description}`,
  );

  for (const article of knowledgeArticleList) {
    lines.push(`- [${article.title}](${absoluteUrl(article.path)}): ${article.description}`);
  }

  lines.push(
    "",
    "## Utvidet teknisk produktdokumentasjon",
    "",
    `- [Komplett produkt- og spesifikasjonsoversikt (llms-full.txt)](${absoluteUrl("/llms-full.txt")}): Fullstendige materialspesifikasjoner, måletabeller, vaskeanvisninger og bruksområder for alle aktive produkter.`,
    "",
  );

  return lines.join("\n");
}

export function buildLlmsFullTxt(): string {
  const sections: string[] = [
    buildLlmsTxt().trimEnd(),
    "",
    "---",
    "",
    "# Detaljerte produktspesifikasjoner (Verifiserte kildedata)",
    "",
    `Selger: ${siteIdentity.name} (${siteIdentity.legalName}, org.nr. ${siteIdentity.organizationNumber})`,
    `Kundeservice: ${siteIdentity.customerService.email} / ${siteIdentity.customerService.telephone}`,
    "Levering i Norge: Frakt 99 kr under 999 kr, gratis frakt fra 999 kr. 14 dagers angrerett og gratis størrelsesbytte.",
    "",
  ];

  for (const handle of ACTIVE_PRODUCT_HANDLES) {
    if (!productFacts(handle)?.channels.llmsTxt) continue;
    const entry = getProductPageContent(handle);
    if (!entry) continue;
    const url = absoluteUrl(productPath(handle));
    const descriptionText = getProductPageDescriptionText(handle) ?? "";
    sections.push(`## ${entry.description.title}`);
    sections.push(`URL: ${url}`);
    sections.push(weightSummary(handle));
    sections.push("");
    if (descriptionText) {
      sections.push(descriptionText);
      sections.push("");
    }

    for (const accordion of entry.accordion ?? []) {
      sections.push(`### ${entry.description.title} – ${accordion.title}`);
      for (const group of accordion.groups) {
        if (group.title) sections.push(`#### ${group.title}`);
        for (const row of group.rows ?? []) {
          sections.push(`- ${row.label}: ${row.value}`);
        }
        for (const paragraph of group.paragraphs ?? []) {
          sections.push(paragraph.trim());
        }
        for (const item of group.items ?? []) {
          sections.push(`- ${item.trim()}`);
        }
        if (group.note) {
          sections.push(`${group.note.title}: ${group.note.text}`);
        }
      }
      sections.push("");
    }

    const family = resolveProductSizeGuideFamily(handle);
    const sizeGuide = getProductSizeGuideContent(family);
    if (sizeGuide.columns.length > 0 && sizeGuide.rows.length > 0) {
      sections.push(`### ${entry.description.title} – ${sizeGuide.tableCaption || "Måletabell"}`);
      sections.push(`| ${sizeGuide.rowHeader || "Mål"} | ${sizeGuide.columns.join(" | ")} |`);
      sections.push(`| --- | ${sizeGuide.columns.map(() => "---").join(" | ")} |`);
      for (const row of sizeGuide.rows) {
        sections.push(`| ${row.measurement} | ${row.values.join(" | ")} |`);
      }
      sections.push("");
    }
  }

  return `${sections.join("\n").trimEnd()}\n`;
}
