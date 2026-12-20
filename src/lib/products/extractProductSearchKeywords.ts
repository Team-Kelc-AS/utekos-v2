import { getProductPageContent } from "@/lib/products/content";

/**
 * Ekstraherer kompakte, verifiserte søkenøkkelord fra den lokale produktsideteksten
 * og trekkspillfaktaene (materialer, egenskaper, bruksområder, funksjoner og passform).
 * Returnerer tom liste for handles uten kuratert innhold.
 */
export function extractProductSearchKeywords(handle: string): string[] {
  const entry = getProductPageContent(handle);
  if (!entry) return [];

  const parts: string[] = [];
  if (entry.description.lead) parts.push(entry.description.lead);

  for (const block of entry.description.blocks) {
    if (block.title) parts.push(block.title);
    if (block.paragraphs) parts.push(...block.paragraphs);
    if (block.items) parts.push(...block.items);
  }

  for (const section of entry.accordion ?? []) {
    parts.push(section.title);
    for (const group of section.groups) {
      if (group.title) parts.push(group.title);
      if (group.rows) {
        for (const row of group.rows) {
          parts.push(`${row.label} ${row.value}`);
        }
      }
      if (group.items) parts.push(...group.items);
      if (group.paragraphs) parts.push(...group.paragraphs);
    }
  }

  const seen = new Set<string>();
  const deduplicated: string[] = [];
  for (const raw of parts) {
    const cleaned = raw.replace(/\s+/g, " ").trim();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    deduplicated.push(cleaned);
  }
  return deduplicated;
}
