import type { Configuration } from "@vercel/otel";

type SpanProcessor = Exclude<
  NonNullable<Configuration["spanProcessors"]>[number],
  string
>;
type EndedSpan = Parameters<SpanProcessor["onEnd"]>[0];
type AttributeBag = Record<string, unknown>;

const URL_CREDENTIALS = /(https?:\/\/)[^\s/?#@"'<>]*@/gi;
// Also matches an address that is itself percent-encoded inside another one.
const SECRET_PARAMETER =
  /((?:^|[?&#]|%3F|%26|%23)(?:access_token|refresh_token|id_token|input_token|token_hash|token|client_secret|secret|api_key|apikey|key|password)(?:=|%3D))[^&#\s"'<>]+/gi;

/**
 * Hides the value of access keys and passwords in addresses. Everything else,
 * such as fbclid and other IDs, is kept exactly as it was sent.
 */
export function hideSecretsInText(value: string) {
  return value
    .replace(URL_CREDENTIALS, "$1")
    .replace(SECRET_PARAMETER, "$1***");
}

function hideSecretsInAttributes(attributes: AttributeBag) {
  for (const [key, value] of Object.entries(attributes)) {
    if (typeof value === "string") {
      attributes[key] = hideSecretsInText(value);
    } else if (Array.isArray(value)) {
      attributes[key] = value.map((item) =>
        typeof item === "string" ? hideSecretsInText(item) : item,
      );
    }
  }
}

/**
 * Automatic fetch spans store the complete URL, and some providers only
 * accept their access token in the query string. Must be registered before
 * the exporting processors, because they receive the same span object.
 */
export function createSpanSecretFilter(): SpanProcessor {
  return {
    onStart() {},
    onEnd(span: EndedSpan) {
      const mutable = span as unknown as {
        name: string;
        attributes: AttributeBag;
        events: { attributes?: AttributeBag }[];
        links: { attributes?: AttributeBag }[];
        status: { code: number; message?: string };
      };
      mutable.name = hideSecretsInText(mutable.name);
      hideSecretsInAttributes(mutable.attributes);
      for (const entry of [...mutable.events, ...mutable.links]) {
        if (entry.attributes) hideSecretsInAttributes(entry.attributes);
      }
      if (mutable.status.message) {
        mutable.status = {
          ...mutable.status,
          message: hideSecretsInText(mutable.status.message),
        };
      }
    },
    forceFlush: async () => {},
    shutdown: async () => {},
  };
}
