import dns from "node:dns";
import net from "node:net";

/**
 * Server-side `fetch` (Node's bundled undici) uses the `net` defaults, so
 * Happy Eyeballs is on with a 250 ms timer per address. Vercel functions have
 * no IPv6 route: when the event loop is busy rendering for more than 250 ms
 * after the IPv4 SYN, the timer fires before the finished connect is read,
 * the IPv6 fallback fails at once with ENETUNREACH, and fetch fails in under a
 * second with `AggregateError [ETIMEDOUT]` from `internalConnectMultiple`.
 *
 * Connect to the IPv4 address only. Undici's own connect timeout (10 s) still
 * applies, and it lets pending I/O run before it reports a timeout.
 * See docs/fetch-etimedout-investigation-2026-12-08.md.
 */
export function configureOutboundNetworking(): void {
  dns.setDefaultResultOrder("ipv4first");
  net.setDefaultAutoSelectFamily(false);
}
