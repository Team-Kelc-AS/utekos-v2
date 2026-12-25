import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { SpanStatusCode, trace } from "@opentelemetry/api";
import {
  createSpanSecretFilter,
  hideSecretsInText,
} from "../src/lib/observability/createSpanSecretFilter";

test("hides only secrets and keeps every other parameter unchanged", () => {
  assert.equal(
    hideSecretsInText(
      "fetch POST https://user:pw@tr.example.com/v3/id/events?access_token=hemmelig&fbclid=IwAR0_a-b%2Bc&x=1#y",
    ),
    "fetch POST https://tr.example.com/v3/id/events?access_token=***&fbclid=IwAR0_a-b%2Bc&x=1#y",
  );
  assert.equal(
    hideSecretsInText("failed: https://a.no?key=hemmelig and https://b.no/x"),
    "failed: https://a.no?key=*** and https://b.no/x",
  );
  assert.equal(
    hideSecretsInText(
      "https://a.no/#access_token=hemmelig&refresh_token=hemmelig&type=magiclink",
    ),
    "https://a.no/#access_token=***&refresh_token=***&type=magiclink",
  );
  assert.equal(
    hideSecretsInText(
      "https://a.no/?til=https%3A%2F%2Fb.no%3Faccess_token%3Dhemmelig&fbclid=1",
    ),
    "https://a.no/?til=https%3A%2F%2Fb.no%3Faccess_token%3D***&fbclid=1",
  );
  const page =
    "https://utekos.no/produkter/utekos-techdown?utm_source=fb&utm_campaign=a+b&fbclid=IwAR0&gclid=1&ScCid=2&_epik=3&cart=4&monkey=5";
  assert.equal(hideSecretsInText(page), page);
  assert.equal(hideSecretsInText("Hva er dette?"), "Hva er dette?");
});

test("the automatic Vercel export never receives a secret, but keeps the address", async () => {
  const received: string[] = [];
  const server = createServer((request, response) => {
    received.push(request.url ?? "");
    response.end("ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  // Same hook the Vercel runtime uses to collect spans from the "auto" exporter.
  const reported: unknown[] = [];
  const pending: Promise<unknown>[] = [];
  const context = {
    waitUntil: (work: Promise<unknown> | (() => Promise<unknown>)) => {
      pending.push(typeof work === "function" ? work() : work);
    },
    headers: {},
    url: `${base}/`,
    telemetry: { reportSpans: (data: unknown) => reported.push(data) },
  };
  Object.assign(globalThis, {
    [Symbol.for("@vercel/request-context")]: { get: () => context },
  });

  // Package is ESM only, so it is loaded dynamically.
  const { registerOTel } = await import("@vercel/otel");
  registerOTel({
    serviceName: "test",
    spanProcessors: [createSpanSecretFilter(), "auto"],
  });

  try {
    await trace.getTracer("test").startActiveSpan("root", async (root) => {
      root.setAttribute("http.target", "/vare?fbclid=IwAR0_hel");
      root.setAttribute("url.query", "access_token=hemmelig&fbclid=IwAR0_hel");
      root.recordException(new Error(`failed ${base}/a?key=hemmelig`));
      root.setStatus({
        code: SpanStatusCode.ERROR,
        message: `failed ${base}/a?key=hemmelig`,
      });
      await (await fetch(`${base}/v3/events?access_token=hemmelig`)).text();
      root.end();
    });
    await (
      trace.getTracerProvider() as unknown as {
        getDelegate(): { forceFlush(): Promise<void> };
      }
    )
      .getDelegate()
      .forceFlush();
    await Promise.all(pending);
  } finally {
    server.close();
  }

  assert.deepEqual(received, ["/v3/events?access_token=hemmelig"]);
  const exported = JSON.stringify(reported);
  assert.match(exported, /\/v3\/events/);
  assert.match(exported, /"root"/);
  assert.match(exported, /\/vare\?fbclid=IwAR0_hel/);
  assert.match(exported, /access_token=\*\*\*&fbclid=IwAR0_hel/);
  assert.doesNotMatch(exported, /hemmelig/);
});
