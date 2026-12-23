import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import path from "node:path";

const nextConfig: NextConfig = {
  typedRoutes: true,
  outputFileTracingIncludes: { "/api/cron/gavebevis": ["./public/images/gavebevis/*.png"] },
  cacheComponents: true,
  turbopack: {
    resolveAlias: {
      "next/dist/server/use-cache/cache-tag":
        "next/dist/esm/server/use-cache/cache-tag.js",
      "next/dist/server/use-cache/cache-life":
        "next/dist/esm/server/use-cache/cache-life.js",
    },
  },
  reactCompiler: true,
  partialPrefetching: true,
  // Resolve route/variant validation before sending headers, so invalid URLs
  // return HTTP 404 instead of a streamed 200 containing a not-found screen.
  htmlLimitedBots: /.*/,
  // On Vercel (@vercel/next sets NEXT_ADAPTER_PATH), keep those requests off the prerender
  // shell on Next.js 16.5 as well; config/vercel-adapter.mjs explains the hydration error.
  adapterPath: process.env.NEXT_ADAPTER_PATH
    ? path.join(process.cwd(), "config", "vercel-adapter.mjs")
    : undefined,
  experimental: {
    agentUpgrade: "security",
    // Unmatched URLs must use one complete 404 document, rather than replaying
    // the partially prerendered app shell against Next's fallback route tree.
    globalNotFound: true,
    // 4 MB of contact images, with room for form fields and multipart headers.
    serverActions: { bodySizeLimit: "4.25mb" },
    cssChunking: "graph",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/s/files/1/0634/2154/6744/**",
      },
    ],
  },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  async headers() {
    return [
      {
        source: "/fittingroom/:file([a-z]+-[0-9a-f]{12}\\.(?:glb|bin))",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The fitting room asks for these with ?v=<content hash>.
        source: "/fittingroom/studio/:file([\\w-]+\\.(?:js|glb|jpg))",
        has: [{ type: "query", key: "v" }],
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/kampanje/julegaver",
        headers: [{ key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" }],
      },
      {
        // Content-addressed TechDown models can be cached until their hash changes.
        source: "/3d/:file(techdown-liten-[a-z]+-[0-9a-f]{12}\\.glb)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "feed\\.utekos\\.no" }],
          destination: "https://backend.utekos.no/klarna-feed.xml",
        },
      ],
      afterFiles: [
        "/klarna-feed.xml",
        "/api/feeds/microsoft-merchant",
        "/openai-ads-products.csv",
        "/pinterest-catalog.tsv",
        "/snapchat-catalog.tsv",
        "/meta-catalog.tsv",
      ].map(
        (source) => ({
          source,
          destination: `https://backend.utekos.no${source}`,
        }),
      ),
    };
  },
  async redirects() {
    return [
      { source: "/kampanje/julegave", destination: "/kampanje/julegaver", permanent: false },
      { source: "/produkter/utekos-svale", destination: "/produkter", permanent: true },
      {
        source: "/skreddersy-varmen",
        destination: "/produkter/utekos-techdown",
        permanent: true,
      },
      {
        source: "/produkter/techdown",
        destination: "/produkter/utekos-techdown",
        permanent: true,
      },
      { source: "/contact", destination: "/kontaktskjema", permanent: true },
      {
        source: "/pages/contact",
        destination: "/kontaktskjema",
        permanent: true,
      },
      {
        source: "/pages/kundeservice",
        destination: "/kontaktskjema",
        permanent: true,
      },
      {
        source: "/nbcc",
        destination: "/produkter/camping-og-bobil/nbcc",
        permanent: true,
      },
      { source: "/kunnskap", destination: "/uteguiden", permanent: true },
      {
        source: "/kunnskap/:path*",
        destination: "/uteguiden/:path*",
        permanent: true,
      },
    ];
  },
};

const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm"], rehypePlugins: ["rehype-slug"] },
});

export default withMDX(nextConfig);
