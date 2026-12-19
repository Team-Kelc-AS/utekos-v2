const OTEL_SERVICE_NAME =
  process.env.VERCEL_PROJECT_NAME || "utekos-headless";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const [
      { configureOutboundNetworking },
      { registerOTel },
      { OpenTelemetry },
      { registerTelemetry },
    ] = await Promise.all([
      import("./lib/net/outboundNetworking"),
      import("@vercel/otel"),
      import("@ai-sdk/otel"),
      import("ai"),
    ]);

    configureOutboundNetworking();
    registerOTel({
      serviceName: OTEL_SERVICE_NAME,
      instrumentationConfig: {
        fetch: {
          propagateContextUrls: ["https://backend.utekos.no/"],
        },
      },
    });
    registerTelemetry(new OpenTelemetry());
  }
}
