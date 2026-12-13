export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { configureOutboundNetworking } = await import("./lib/net/outboundNetworking");
    configureOutboundNetworking();
  }
}
