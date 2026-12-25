const OTEL_SERVICE_NAME =
  process.env.VERCEL_PROJECT_NAME || "utekos-headless";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const [
      { configureOutboundNetworking },
      { registerOTel },
      { OpenTelemetry },
      { registerTelemetry },
      { createSpanSecretFilter },
    ] = await Promise.all([
      import("./lib/net/outboundNetworking"),
      import("@vercel/otel"),
      import("@ai-sdk/otel"),
      import("ai"),
      import("./lib/observability/createSpanSecretFilter"),
    ]);

    configureOutboundNetworking();
    registerOTel({
      serviceName: OTEL_SERVICE_NAME,
      spanProcessors: [createSpanSecretFilter(), "auto"],
      instrumentationConfig: {
        fetch: {
          propagateContextUrls: ["https://backend.utekos.no/"],
        },
      },
    });
    registerTelemetry(new OpenTelemetry());
  }
}
