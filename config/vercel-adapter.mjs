// Vercel's Next.js deployment adapter, with `supportsHtmlLimitedBotPrerenders` turned off.
//
// Next.js 16.5 lets an adapter declare that the platform serves prerenders to HTML-limited
// bots itself. Vercel's adapter declares it whenever `cacheComponents` is on, so Next.js drops
// the user-agent condition from each prerender's `bypassFor` and the CDN serves the partial
// prerender shell to every user agent that `htmlLimitedBots` matches (unless the shell's
// metadata is dynamic). The dynamic resume behind that shell still treats those user agents as
// HTML-limited bots (`serveStreamingMetadata` is false in app-page-runtime), so it renders
// blocking metadata and a React tree that does not match the shell's streaming-metadata tree:
// the browser throws hydration error #418 and client-renders the page. With our
// `htmlLimitedBots: /.*/` that is every visitor.
//
// An omitted or false capability keeps Next.js' default output behaviour
// (node_modules/next/dist/docs/app/api-reference/adapters/api-reference.md): the user-agent
// condition stays in `bypassFor`, matching requests bypass the shell and render dynamically
// with metadata in the initial <head>, as on Next.js 16.4.
//
// @vercel/next selects its adapter through NEXT_ADAPTER_PATH, and next.config.ts points
// `adapterPath` at this file only while that variable is set. Remove this file once Next.js
// resumes HTML-limited bot requests with the same metadata mode as the shell.
import { realpathSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const vercelAdapterPath = process.env.NEXT_ADAPTER_PATH;

if (!vercelAdapterPath) {
  throw new Error("config/vercel-adapter.mjs wraps the adapter named by NEXT_ADAPTER_PATH, which is not set.");
}
if (realpathSync(vercelAdapterPath) === realpathSync(fileURLToPath(import.meta.url))) {
  throw new Error("NEXT_ADAPTER_PATH points at config/vercel-adapter.mjs itself, not at Vercel's adapter.");
}

// Next.js loads adapters the same way: import(), then `default || module`.
const loaded = await import(pathToFileURL(vercelAdapterPath).href);
const vercelAdapter = loaded.default || loaded;

if (typeof vercelAdapter?.onBuildComplete !== "function") {
  throw new Error(`NEXT_ADAPTER_PATH (${vercelAdapterPath}) does not export a Next.js adapter.`);
}

const adapter = {
  ...vercelAdapter,
  async onBuildComplete(context) {
    // The Christmas page has static metadata and ensureStatic = 'navigation'.
    // Complete outputs have no resume step, so they cannot hit the mismatch
    // above. Keep POST, Server Action and all other bypass conditions intact.
    for (const output of context.outputs?.prerenders ?? []) {
      if (
        output.route !== "/kampanje/julegaver" ||
        output.routeType !== "page" ||
        output.compute !== "static" ||
        output.response !== "complete" ||
        !output.fallback?.filePath ||
        output.fallback.postponedState ||
        !output.config.bypassFor
      ) continue;

      output.config = {
        ...output.config,
        bypassFor: output.config.bypassFor.filter(condition => !(
          condition.type === "header" &&
          condition.key.toLowerCase() === "user-agent" &&
          condition.value === ".*(?:.*).*"
        )),
      };
    }
    return vercelAdapter.onBuildComplete(context);
  },
  getCapabilities(context) {
    const capabilities = vercelAdapter.getCapabilities?.call(vercelAdapter, context) ?? {};
    return { ...capabilities, supportsHtmlLimitedBotPrerenders: false };
  },
};

console.log(`Wrapped the ${vercelAdapter.name ?? "Next.js"} adapter: supportsHtmlLimitedBotPrerenders is off (config/vercel-adapter.mjs).`);

export default adapter;
