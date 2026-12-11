import { sanitizeClientErrorFilename, sanitizeClientErrorStack } from '../logging/sanitizeClientErrorDetails'

// Locations a browser assigns to code that utekos.no never served: extension
// content scripts, Safari's masked extension URLs and scripts an in-app browser
// or app webview injects under its own scheme (for example WKWebView `user-script:`).
const FOREIGN_SCRIPT_LABELS = new Set([
  '/:script/browser-extension',
  '/:script/browser-masked',
  '/:script/unknown-protocol'
])

// True when a window error was thrown by a script the site does not serve and
// no served script appears in its stack. Such reports cannot be acted on and
// only add noise to client.error. A served frame in the stack keeps the report,
// because an injected wrapper can fail while running our code.
export function isUnattributableWindowError(event: Pick<ErrorEvent, 'filename' | 'error'>): boolean {
  if (!event.filename) return false
  if (!FOREIGN_SCRIPT_LABELS.has(sanitizeClientErrorFilename(event.filename))) return false
  const stack = event.error instanceof Error ? event.error.stack : undefined
  return !stack || sanitizeClientErrorStack(stack) === ''
}
