/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { buildSync } = require('esbuild');
const Module = require('node:module');
function bundled(root, entry) {
  const cwd = path.resolve(__dirname, root);
  const code = buildSync({ absWorkingDir: cwd, entryPoints: [entry], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text;
  const mod = new Module(path.join(cwd, 'test-bundle.cjs'), module);
  mod.filename = path.join(cwd, 'test-bundle.cjs');
  mod.paths = module.paths;
  mod._compile(code, mod.filename);
  return mod.exports;
}
const sanitizer = bundled('..', 'src/lib/observability/logging/sanitizeClientErrorDetails.ts');
const frontend = bundled('..', 'src/lib/observability/logging/clientLogPayloadSchema.ts');
const backend = bundled(process.env.CLIENT_ERROR_BACKEND_ROOT || '..', 'src/lib/observability/logging/clientLogPayloadSchema.ts');
const appContract = bundled(process.env.CLIENT_ERROR_BACKEND_ROOT || '..', 'src/lib/observability/logging/appLogContract.ts');
const asset = '/_next/static/chunks/abc-123.js';

test('Chrome, Firefox and Safari locations survive repeated sanitization without secrets', () => {
  const stack = `Error: customer@example.com token=secret\n    at privateCustomer (https://utekos.no${asset}?token=secret:12:34)\nfn@https://utekos.no${asset}:56:78\nhttps://utekos.no${asset}:9:10\n    at https://external.example/customer@example.com.js:3:4`;
  const result = sanitizer.sanitizeClientErrorStack(stack);
  assert.equal(result, `    at ${asset}:12:34\n    at ${asset}:56:78\n    at ${asset}:9:10\n    at ${sanitizer.sanitizeClientErrorFilename('https://external.example')}:3:4`);
  assert.equal(sanitizer.sanitizeClientErrorStack(result), result);
  assert.doesNotMatch(result, /secret|customer|privateCustomer|external\.example/);
  assert.equal(sanitizer.sanitizeClientErrorStack('arbitrary private text'), '');
  assert.equal(sanitizer.sanitizeClientErrorFilename(`https://utekos.no${asset}?email=private#secret`), asset);
  assert.match(sanitizer.sanitizeClientErrorFilename('https://host/customer@example.com'), /^\/:script\/external-origin-[a-f0-9]{16}$/);
  assert.equal(sanitizer.sanitizeClientErrorStack(Array(50).fill(`at https://utekos.no${asset}:1:2`).join('\n')).split('\n').length, 10);
});

test('frontend and backend contracts retain stack and event position; legacy reports still accepted', () => {
  const payload = { event: 'client_error', level: 'error', data: { source: 'window_error', message: 'TypeError', filename: `https://utekos.no${asset}?secret=1`, stack: `at https://utekos.no${asset}:12:34`, line: 12, column: 34, operation: 'window' }, context: { pathname: '/produkter/test' } };
  const sent = frontend.clientLogPayloadSchema.parse(payload);
  const received = backend.clientLogPayloadSchema.parse(sent);
  assert.equal(received.data.filename, asset);
  assert.equal(received.data.stack, `    at ${asset}:12:34`);
  assert.equal(received.data.line, 12);
  assert.equal(received.data.column, 34);
  assert.equal(received.data.operation, 'window');
  const logged = appContract.appLogInputSchema.parse(backend.toAppLogInput(received));
  assert.equal(logged.event, 'client.error');
  assert.deepEqual(logged.data, received.data);
  assert.equal(backend.clientLogPayloadSchema.safeParse({ ...payload, data: { source: 'window_error', message: 'Error' } }).success, true);
});

test('production reporter sends original stack and ErrorEvent coordinates through fetch', async () => {
  const { reportClientCaughtError } = bundled('..', 'src/lib/observability/client/reportClientCaughtError.ts');
  const oldWindow = global.window, oldFetch = global.fetch, oldEnv = process.env.NODE_ENV;
  let sent;
  global.window = { location: { pathname: '/produkter/test' } };
  global.fetch = async (_url, options) => { sent = JSON.parse(options.body); return new Response(null); };
  process.env.NODE_ENV = 'production';
  try {
    const error = new TypeError('customer@example.com');
    error.stack = `TypeError: customer@example.com\n    at fn (https://utekos.no${asset}:12:34)`;
    reportClientCaughtError(error, 'window', { filename: `https://utekos.no${asset}`, lineno: 12, colno: 34 });
    assert.equal(sent.data.stack, `    at ${asset}:12:34`);
    assert.equal(sent.data.line, 12);
    assert.equal(sent.data.column, 34);
    assert.equal(sent.data.message, 'TypeError');
    reportClientCaughtError(error, 'promise');
    assert.equal(sent.data.operation, 'promise');
    assert.equal(sent.data.stack, `    at ${asset}:12:34`);
    reportClientCaughtError('private rejection', 'promise', { lineno: NaN, colno: -1 });
    assert.equal(sent.data.line, undefined);
    assert.doesNotMatch(JSON.stringify(sent), /private rejection|customer@example/);
  } finally {
    global.window = oldWindow; global.fetch = oldFetch;
    if (oldEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = oldEnv;
  }
});

test('browser listeners capture ErrorEvent and rejected promise and detach cleanly', async () => {
  const { chromium } = require('playwright');
  const code = buildSync({ entryPoints: [path.resolve(__dirname, '../src/lib/observability/client/registerClientErrorListeners.ts')], bundle: true, platform: 'browser', format: 'iife', globalName: 'errorLogging', define: { 'process.env.NODE_ENV': '"production"' }, write: false }).outputFiles[0].text;
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: code });
    const results = await page.evaluate(() => {
      const payloads = [];
      window.fetch = async (_url, options) => { payloads.push(JSON.parse(options.body)); return new Response(null); };
      const stop = errorLogging.registerClientErrorListeners();
      const error = new TypeError('private@example.com');
      error.stack = 'TypeError: private@example.com\n    at f (https://utekos.no/_next/static/chunks/test.js?secret=1:7:9)';
      const emit = () => window.dispatchEvent(new ErrorEvent('error', { error, filename: 'https://utekos.no/_next/static/chunks/test.js?secret=1', lineno: 7, colno: 9 }));
      const injected = new Error('in-app browser bridge');
      injected.stack = 'Error: in-app browser bridge\n    at bridge (user-script:3:1:11722)';
      window.dispatchEvent(new ErrorEvent('error', { error: injected, filename: 'user-script:3', lineno: 1, colno: 11722 }));
      window.dispatchEvent(new ErrorEvent('error', { message: 'Error', filename: 'chrome-extension://private/content.js', lineno: 1, colno: 1 }));
      emit();
      window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection', { promise: Promise.resolve(), reason: error }));
      stop(); emit();
      return payloads;
    });
    assert.equal(results.length, 2);
    assert.equal(results[0].data.line, 7);
    assert.equal(results[0].data.column, 9);
    assert.equal(results[0].data.filename, '/_next/static/chunks/test.js');
    assert.equal(results[1].data.operation, 'promise');
    assert.equal(results[1].data.stack, '    at /_next/static/chunks/test.js:7:9');
    assert.doesNotMatch(JSON.stringify(results), /private@example|secret/);
  } finally { await browser.close(); }
});


test('window errors from scripts the site never served are not reported', () => {
  const { isUnattributableWindowError } = bundled('..', 'src/lib/observability/client/isUnattributableWindowError.ts');
  const withStack = stack => Object.assign(new Error('injected'), { stack });
  const foreign = [
    { filename: 'user-script:3', error: withStack('Error: injected\n    at bridge (user-script:3:1:11722)') },
    { filename: 'user-script:3', error: withStack('bridge@user-script:3:1:11722') },
    { filename: 'user-script:3', error: null },
    { filename: 'chrome-extension://private/content.js', error: null },
    { filename: 'safari-extension://private/content.js', error: withStack('') },
    { filename: 'webkit-masked-url://hidden/', error: withStack('fn@webkit-masked-url://hidden/:1:2') },
  ];
  for (const event of foreign) assert.equal(isUnattributableWindowError(event), true, event.filename);
  const attributable = [
    // An injected wrapper failing while running our code still points at us.
    { filename: 'user-script:3', error: withStack(`Error: wrapped\n    at bridge (user-script:3:1:5)\n    at addToCart (https://utekos.no${asset}:12:34)`) },
    { filename: `https://utekos.no${asset}`, error: withStack('') },
    { filename: 'https://www.googletagmanager.com/gtm.js?id=GTM-PRIVATE', error: null },
    { filename: 'blob:https://utekos.no/worker', error: null },
    { filename: '', error: null },
  ];
  for (const event of attributable) assert.equal(isUnattributableWindowError(event), false, event.filename);
});

test('known external scripts and inline documents retain source without account IDs', () => {
  const sources = [
    ['https://www.googletagmanager.com/gtm.js?id=GTM-PRIVATE', '/:script/google-tag-manager'],
    ['https://connect.facebook.net/signals/config/123456?secret=1', '/:script/meta'],
    ['https://x.klarnacdn.net/apf/beta/library/main.js', '/:script/klarna'],
    ['chrome-extension://private-extension/content.js', '/:script/browser-extension'],
    ['https://utekos.no/produkter/private-handle?email=private@example.com', '/produkter/:product'],
    ['https://utekos.no/analytics/meta-pixel-canonical-v1.js', '/analytics/meta-pixel-canonical-v1.js'],
    ['https://utekos.no/analytics/pinterest-tag-canonical-v1.js', '/analytics/pinterest-tag-canonical-v1.js'],
    ['https://s.pinimg.com/ct/core.js', '/:script/pinterest'],
    ['https://utekos.no/analytics/snapchat-pixel-canonical-v1.js', '/analytics/snapchat-pixel-canonical-v1.js'],
    ['https://sc-static.net/scevent.min.js', '/:script/snapchat'],
  ];
  for (const [url, expected] of sources) {
    assert.equal(sanitizer.sanitizeClientErrorFilename(url), expected);
    assert.equal(sanitizer.sanitizeClientErrorFilename(expected), expected);
    const payload = { event: 'client_error', level: 'error', data: { source: 'window_error', filename: url }, context: { pathname: '/produkter/test' } };
    const sent = frontend.clientLogPayloadSchema.parse(payload);
    assert.equal(backend.clientLogPayloadSchema.parse(sent).data.filename, expected);
  }
  const stack = sanitizer.sanitizeClientErrorStack('at https://www.googletagmanager.com/gtm.js?id=GTM-PRIVATE:1:11853');
  assert.equal(stack, '    at /:script/google-tag-manager:1:11853');
  assert.equal(sanitizer.sanitizeClientErrorStack(stack), stack);
});

test('collector HTTP status survives browser/backend logging without response details', () => {
  const messages = bundled('..', 'src/lib/observability/client/sanitizeClientErrorBeacon.ts');
  for (const status of [400, 401, 408, 413, 429, 500, 503]) {
    const message = messages.sanitizeClientErrorMessage(`page_view.collector: Error: collector_http_${status} private@example.com`);
    assert.equal(message, `CollectorHTTPError #${status}`);
    const sent = frontend.clientLogPayloadSchema.parse({
      event: 'client_error', level: 'error', data: { source: 'window_error', message },
      context: { pathname: '/produkter/comfyrobe' },
    });
    const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(sent));
    assert.equal(logged.data.message, message);
    assert.doesNotMatch(JSON.stringify(logged), /private|example/);
    assert.equal(appContract.appLogInputSchema.safeParse(logged).success, true);
  }
  assert.equal(messages.sanitizeClientErrorMessage('collector_http_500123'), 'ClientError');
  assert.equal(messages.sanitizeClientErrorMessage('collector_http_999'), 'ClientError');
});

test('Meta collection deadline keeps its fixed reason through browser and backend without private details', () => {
  const messages = bundled('..', 'src/lib/observability/client/sanitizeClientErrorBeacon.ts');
  for (const raw of [
    'meta.parameter_context: Error: meta_parameter_collection_timeout private@example.com token=secret',
    'MetaParameterCollectionTimeout',
  ]) {
    const message = messages.sanitizeClientErrorMessage(raw);
    assert.equal(message, 'MetaParameterCollectionTimeout');
    const sent = frontend.clientLogPayloadSchema.parse({
      event: 'client_error', level: 'error',
      data: { source: 'window_error', operation: 'caught', message },
      context: { pathname: '/' },
    });
    const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(sent));
    assert.equal(logged.data.message, 'MetaParameterCollectionTimeout');
    assert.equal(logged.level, 'ERROR');
    assert.doesNotMatch(JSON.stringify(logged), /private|token|secret/);
    assert.equal(appContract.appLogInputSchema.safeParse(logged).success, true);
  }
  for (const raw of ['meta_parameter_collection_timeout_private', 'MetaParameterCollectionTimeoutPrivate']) {
    assert.equal(messages.sanitizeClientErrorMessage(raw), 'ClientError');
  }
});

test('fixed tracking failure reasons survive browser and backend without private details', () => {
  const messages = bundled('..', 'src/lib/observability/client/sanitizeClientErrorBeacon.ts');
  const codes = [
    ['meta_cookie_continuity_restore_failed', 'MetaCookieContinuityRestoreFailed'],
    ['customer_matching_unavailable', 'CustomerMatchingUnavailable'],
    ['dispatch_failed', 'CanonicalDispatchFailed'],
    ['event_contract_invalid', 'EventContractInvalid'],
  ];
  for (const [reason, code] of codes) {
    const raw = `operation: Error: ${reason} private@example.com token=secret`;
    assert.equal(messages.sanitizeClientErrorMessage(raw), code);
    const sent = frontend.clientLogPayloadSchema.parse({
      event: 'client_error', level: 'error',
      data: { source: 'window_error', operation: 'caught', message: code },
      context: { pathname: '/' },
    });
    const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(sent));
    assert.equal(logged.data.message, code);
    assert.doesNotMatch(JSON.stringify(logged), /private|token|secret/);
    assert.equal(appContract.appLogInputSchema.safeParse(logged).success, true);
    assert.equal(messages.sanitizeClientErrorMessage(reason + '_private'), 'ClientError');
    assert.equal(messages.sanitizeClientErrorMessage(code + 'Private'), 'ClientError');
  }
});

test('syntax categories survive both sanitizers without copying tokens or response contents', () => {
  const messages = bundled('..', 'src/lib/observability/client/sanitizeClientErrorBeacon.ts');
  for (const [raw, category] of [
    ["SyntaxError: Unexpected token '<', private@example.com", 'unexpected-less-than'],
    ['SyntaxError: Unexpected end of input private@example.com', 'unexpected-end'],
    ['SyntaxError: Unexpected EOF private@example.com', 'unexpected-end'],
    ['SyntaxError: Invalid or unexpected token private@example.com', 'invalid-token'],
    ["SyntaxError: Unexpected token 'private@example.com'", 'unexpected-token'],
  ]) {
    const message = messages.sanitizeClientErrorMessage(raw);
    assert.equal(message, `SyntaxError #${category}`);
    const sent = frontend.clientLogPayloadSchema.parse({
      event: 'client_error', level: 'error',
      data: { source: 'window_error', message, filename: '/:script/vercel-analytics' },
      context: { pathname: '/' },
    });
    const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(sent));
    assert.equal(logged.data.message, message);
    assert.equal(logged.data.filename, '/:script/vercel-analytics');
    assert.equal(logged.level, 'ERROR');
    assert.doesNotMatch(JSON.stringify(logged), /private|example/);
    assert.equal(appContract.appLogInputSchema.safeParse(logged).success, true);
  }
  assert.equal(messages.sanitizeClientErrorMessage('SyntaxError #private-token'), 'SyntaxError');
  assert.equal(messages.sanitizeClientErrorFilename('https://utekos.no/1234567890abcdef/script.js'), '/:script/site-proxy');
});

test('WebKit distinguishes missing autofill callback from other ReferenceErrors at 1:25', async () => {
  const code = buildSync({ entryPoints: [path.resolve(__dirname, '../src/lib/observability/client/registerClientErrorListeners.ts')], bundle: true, platform: 'browser', format: 'iife', globalName: 'errorLogging', define: { 'process.env.NODE_ENV': '"production"' }, write: false }).outputFiles[0].text;
  const browser = await require('playwright').webkit.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const url = 'https://utekos.no/produkter/utekos-techdown';
    await page.route(url, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>TechDown</title>' }));
    await page.goto(url);
    await page.addScriptTag({ content: code });
    const { reports, countAfterRepeats } = await page.evaluate(async () => {
      const payloads = [];
      window.fetch = async (_url, options) => { payloads.push(JSON.parse(options.body)); return new Response(null); };
      const stop = errorLogging.registerClientErrorListeners();
      const run = scriptText => {
        const script = document.createElement('script');
        script.text = scriptText;
        document.head.appendChild(script);
      };
      const emitMessage = () => window.dispatchEvent(new ErrorEvent('error', {
        message: "ReferenceError: Can't find variable: _AutofillCallbackHandler",
        filename: window.location.href, lineno: 1, colno: 25
      }));
      run('_AutofillCallbackHandler()');
      run('SomeOtherUndefinedSymbol()');
      await new Promise(resolve => setTimeout(resolve, 350));
      run('_AutofillCallbackHandler()');
      emitMessage();
      const countAfterRepeats = payloads.length;
      stop();

      const stopMessageOnly = errorLogging.registerClientErrorListeners();
      emitMessage();
      stopMessageOnly();
      return { reports: payloads, countAfterRepeats };
    });
    assert.equal(countAfterRepeats, 2);
    assert.equal(reports.length, 3);
    const logged = reports.map(report => appContract.appLogInputSchema.parse(
      backend.toAppLogInput(backend.clientLogPayloadSchema.parse(report))
    ));
    assert.deepEqual(logged.map(({ data }) => [data.message, data.filename, data.line, data.column]), [
      ['ReferenceError #missing-autofill-callback', '/produkter/utekos-techdown', 1, 25],
      ['ReferenceError', '/produkter/utekos-techdown', 1, 25],
      ['ReferenceError #missing-autofill-callback', '/produkter/utekos-techdown', 1, 25]
    ]);
    assert.doesNotMatch(JSON.stringify(logged), /_AutofillCallbackHandler|SomeOtherUndefinedSymbol/);
  } finally { await browser.close(); }
});

for (const engine of ['chromium', 'webkit']) {
  test(`${engine}: repeat ReferenceErrors from one document retain the first occurrence`, async () => {
    const code = buildSync({ entryPoints: [path.resolve(__dirname, '../src/lib/observability/client/registerClientErrorListeners.ts')], bundle: true, platform: 'browser', format: 'iife', globalName: 'errorLogging', define: { 'process.env.NODE_ENV': '"production"' }, write: false }).outputFiles[0].text;
    const browser = await require('playwright')[engine].launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.addScriptTag({ content: code });
      const reports = await page.evaluate(async () => {
        const payloads = [];
        window.fetch = async (_url, options) => { payloads.push(JSON.parse(options.body)); return new Response(null); };
        const stop = errorLogging.registerClientErrorListeners();
        const filename = 'https://utekos.no/produkter/utekos-techdown';
        const emit = (name) => {
          const error = new ReferenceError(`${name} is not defined`);
          error.stack = `ReferenceError: ${error.message}\n    at ${filename}:1:25`;
          window.dispatchEvent(new ErrorEvent('error', { error, filename, lineno: 1, colno: 25 }));
        };
        emit('first');
        emit('first');
        emit('first');
        emit('first');
        const burstCount = payloads.length;
        await new Promise(resolve => setTimeout(resolve, 325));
        emit('first');
        emit('second');
        stop();
        return { burstCount, payloads };
      });
      assert.equal(reports.burstCount, 1);
      assert.equal(reports.payloads.length, 3);
      assert.ok(reports.payloads.every(({ data }) => data.message === 'ReferenceError' && data.column === 25));
      assert.doesNotMatch(JSON.stringify(reports.payloads), /is not defined/);
    } finally { await browser.close(); }
  });

  test(`${engine}: real script parse failures distinguish Vercel SDKs without exposing script URLs`, async () => {
    const code = buildSync({ entryPoints: [path.resolve(__dirname, '../src/lib/observability/client/registerClientErrorListeners.ts')], bundle: true, platform: 'browser', format: 'iife', globalName: 'errorLogging', define: { 'process.env.NODE_ENV': '"production"' }, write: false }).outputFiles[0].text;
    const browser = await require('playwright')[engine].launch({ headless: true });
    try {
      for (const [sdk, label, hash, body, category] of [
        ['@vercel/analytics/next', 'vercel-analytics', '1111111111111111', '<!doctype html><p>private@example.com</p>', 'unexpected-less-than'],
        ['@vercel/speed-insights/next', 'vercel-speed-insights', '2222222222222222', 'function unfinished() {', 'unexpected-end'],
        ['unrecognized-sdk', 'site-proxy', '3333333333333333', '<html>private@example.com', 'unexpected-less-than'],
      ]) {
        const page = await browser.newPage();
        await page.route('**/*', route => route.fulfill({ status: 200, contentType: route.request().resourceType() === 'script' ? 'application/javascript' : 'text/html', body: route.request().resourceType() === 'script' ? body : '<!doctype html><html><head></head><body></body></html>' }));
        await page.goto('https://utekos.no/');
        await page.addScriptTag({ content: code });
        await page.evaluate(({ sdk, hash }) => {
          window.testErrorPayloads = [];
          window.fetch = async (_url, options) => { window.testErrorPayloads.push(JSON.parse(options.body)); return new Response(null); };
          errorLogging.registerClientErrorListeners();
          const script = document.createElement('script');
          script.dataset.sdkn = sdk;
          script.src = `/${hash}/script.js?token=private@example.com`;
          document.head.appendChild(script);
        }, { sdk, hash });
        await page.waitForFunction(() => window.testErrorPayloads.length > 0);
        const payloads = await page.evaluate(() => window.testErrorPayloads);
        assert.equal(payloads.length, 1);
        const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(payloads[0]));
        assert.equal(logged.data.filename, `/:script/${label}`);
        assert.equal(logged.data.message, `SyntaxError #${category}`);
        assert.equal(logged.level, 'ERROR');
        assert.doesNotMatch(JSON.stringify(logged), /private|example|11111111|22222222|33333333/);
        await page.close();
      }
    } finally { await browser.close(); }
  });
}

test('React codes and known public pages survive the entire browser/backend log pipeline', () => {
  const messages = bundled('..', 'src/lib/observability/client/sanitizeClientErrorBeacon.ts');
  for (const raw of [
    'Minified React error #418; visit https://react.dev/errors/418?args[]=customer@example.com',
    'window: Error: ReactError #418',
  ]) {
    const message = messages.sanitizeClientErrorMessage(raw);
    assert.equal(message, 'ReactError #418');
    const sent = frontend.clientLogPayloadSchema.parse({
      event: 'client_error', level: 'error', data: { source: 'window_error', message },
      context: { pathname: '/uteguiden/hva-er-glamping?email=customer@example.com' },
    });
    const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(sent));
    assert.equal(logged.data.message, 'ReactError #418');
    assert.equal(logged.context.route, '/uteguiden/hva-er-glamping');
    assert.doesNotMatch(JSON.stringify(logged), /customer|args|email/);
    assert.equal(appContract.appLogInputSchema.safeParse(logged).success, true);
  }
  assert.equal(messages.sanitizeClientErrorMessage('Minified React error #41812345'), 'ClientError');
  assert.equal(messages.sanitizeClientErrorMessage('TypeError: private@example.com'), 'TypeError');
  for (const value of ['/uteguiden/private-person', '/handlehjelp/private-person']) {
    assert.equal(frontend.sanitizeOperationalPathname(value), '/:other');
    assert.equal(backend.sanitizeOperationalPathname(value), '/:other');
  }
});

test('instrumentation catches real initial React hydration failure before tracking mounts', async () => {
  const { chromium } = require('playwright');
  const define = {
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_TRACKING_ENABLED': '"true"',
    'process.env.NEXT_PUBLIC_VERCEL_ENV': '"production"',
    'process.env.VERCEL_ENV': 'undefined',
  };
  const instrumentation = buildSync({ entryPoints: [path.resolve(__dirname, '../src/instrumentation-client.ts')], bundle: true, platform: 'browser', format: 'iife', define, write: false }).outputFiles[0].text;
  const hydration = buildSync({ stdin: { contents: "import {createElement} from 'react'; import {hydrateRoot} from 'react-dom/client'; hydrateRoot(document.getElementById('root'), createElement('p', null, 'client'), {onRecoverableError: error => window.reportError(error)});", resolveDir: path.resolve(__dirname, '..') }, bundle: true, platform: 'browser', format: 'iife', define, write: false }).outputFiles[0].text;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<div id="root"><p>server</p></div>' }));
    for (const origin of ['https://utekos.no', 'https://preview.example']) {
      await page.goto(origin + '/uteguiden/hva-er-glamping');
      await page.evaluate(() => {
        window.testPayloads = [];
        window.fetch = async (_url, options) => { window.testPayloads.push(JSON.parse(options.body)); return new Response(null); };
      });
      await page.addScriptTag({ content: instrumentation });
      await page.addScriptTag({ content: hydration });
      await page.waitForFunction(() => document.querySelector('#root p').textContent === 'client');
      if (origin === 'https://utekos.no') await page.waitForFunction(() => window.testPayloads.length > 0, undefined, { timeout: 3000 });
      const payloads = await page.evaluate(() => window.testPayloads);
      if (origin === 'https://utekos.no') {
        assert.equal(payloads.length, 1);
        assert.equal(payloads[0].data.message, 'ReactError #418');
        assert.equal(payloads[0].context.pathname, '/uteguiden/hva-er-glamping');
      } else assert.equal(payloads.length, 0);
    }
  } finally { await browser.close(); }
});

test('unknown script origins retain a stable private-data-free label through backend ingestion', () => {
  const first = 'https://user:secret@vendor.example/customer@example.com.js?token=private#fragment';
  const label = sanitizer.sanitizeClientErrorFilename(first);
  assert.match(label, /^\/:script\/external-origin-[a-f0-9]{16}$/);
  assert.equal(label, sanitizer.sanitizeClientErrorFilename('http://vendor.example:8080/another-script.js'));
  assert.notEqual(label, sanitizer.sanitizeClientErrorFilename('https://different.example/script.js'));
  assert.equal(label, sanitizer.sanitizeClientErrorFilename(label));
  const sent = frontend.clientLogPayloadSchema.parse({
    event: 'client_error', level: 'error',
    data: { source: 'window_error', filename: first, line: 1, column: 11853,
      stack: `at ${first}:1:11853` },
    context: { pathname: '/produkter/comfyrobe' },
  });
  const logged = backend.toAppLogInput(backend.clientLogPayloadSchema.parse(sent));
  assert.equal(logged.data.filename, label);
  assert.equal(logged.data.stack, `    at ${label}:1:11853`);
  assert.equal(logged.data.column, 11853);
  assert.doesNotMatch(JSON.stringify(logged), /vendor|customer|private|secret|fragment/);
  assert.equal(appContract.appLogInputSchema.safeParse(logged).success, true);
  for (const [url, expected] of [
    ['blob:https://private.example/secret', '/:script/blob'],
    ['data:text/javascript,private', '/:script/data'],
    ['webkit-masked-url://hidden/private', '/:script/browser-masked'],
    ['custom-scheme://private/secret', '/:script/unknown-protocol'],
  ]) {
    assert.equal(sanitizer.sanitizeClientErrorFilename(url), expected);
    assert.equal(sanitizer.sanitizeClientErrorFilename(expected), expected);
  }
});

test('public product diagnostics retain Mikrofiber and Stapper through both sanitizers without query data', () => {
  const local = bundled('..', 'src/lib/observability/logging/sanitizeOperationalPathname.ts');
  const remote = bundled(process.env.CLIENT_ERROR_BACKEND_ROOT || '..', 'src/lib/observability/logging/sanitizeOperationalPathname.ts');
  for (const route of ['/produkter/utekos-mikrofiber', '/produkter/utekos-stapper']) {
    assert.equal(remote.sanitizeOperationalPathname(local.sanitizeOperationalPathname(route + '?email=private@example.test&fbclid=secret')), route);
  }
  assert.equal(remote.sanitizeOperationalPathname('/produkter/private@example.test'), '/produkter/:product');
});
