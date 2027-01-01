import type { MetadataRoute } from 'next';

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character]!);
}

// Next 16.5.1 emits media before lastmod and the video title before the
// thumbnail. Both XSD sequences are significant. Escape raw values only here.
export function serializeSitemap(entries: MetadataRoute.Sitemap): string {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ' +
      'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ' +
      'xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
  ];
  for (const { url, lastModified, images, videos } of entries) {
    lines.push('  <url>', `    <loc>${escapeXml(url)}</loc>`);
    if (lastModified !== undefined) {
      const date = typeof lastModified === 'string' ? lastModified : lastModified.toISOString();
      lines.push(`    <lastmod>${escapeXml(date)}</lastmod>`);
    }
    for (const image of images ?? []) {
      lines.push('    <image:image>', `      <image:loc>${escapeXml(image)}</image:loc>`, '    </image:image>');
    }
    for (const video of videos ?? []) {
      if (!video.content_loc && !video.player_loc) throw new Error(`Missing video URL for ${url}`);
      lines.push(
        '    <video:video>',
        `      <video:thumbnail_loc>${escapeXml(video.thumbnail_loc)}</video:thumbnail_loc>`,
        `      <video:title>${escapeXml(video.title)}</video:title>`,
        `      <video:description>${escapeXml(video.description)}</video:description>`,
      );
      if (video.content_loc) lines.push(`      <video:content_loc>${escapeXml(video.content_loc)}</video:content_loc>`);
      if (video.player_loc) lines.push(`      <video:player_loc>${escapeXml(video.player_loc)}</video:player_loc>`);
      lines.push('    </video:video>');
    }
    lines.push('  </url>');
  }
  return [...lines, '</urlset>', ''].join('\n');
}
