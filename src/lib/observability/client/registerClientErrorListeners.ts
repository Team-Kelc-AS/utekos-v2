import { isUnattributableWindowError } from './isUnattributableWindowError'
import { reportClientCaughtError } from './reportClientCaughtError'
import { isMissingAutofillCallbackError } from './sanitizeClientErrorBeacon'

const REFERENCE_ERROR_REPEAT_MS = 300

export function registerClientErrorListeners(): () => void {
  let lastReferenceError: { signature: string; reportedAt: number } | undefined
  let reportedMissingAutofillCallback = false

  const onError = (event: ErrorEvent) => {
    if (isUnattributableWindowError(event)) return

    const error = event.error
    const referenceError = error instanceof ReferenceError
    if ((referenceError || error == null) &&
      isMissingAutofillCallbackError(referenceError ? error.message : event.message)) {
      if (reportedMissingAutofillCallback) return
      reportedMissingAutofillCallback = true
    } else if (referenceError && event.filename) {
      // Some in-app browsers report the same exception several times in one burst.
      const signature = JSON.stringify([
        event.filename, event.lineno, event.colno, error.message, error.stack
      ])
      const now = performance.now()
      if (lastReferenceError?.signature === signature &&
        now - lastReferenceError.reportedAt < REFERENCE_ERROR_REPEAT_MS) return
      lastReferenceError = { signature, reportedAt: now }
    }

    reportClientCaughtError(event.error ?? event.message, 'window', event)
  }
  const onRejection = (event: PromiseRejectionEvent) =>
    reportClientCaughtError(event.reason, 'promise')
  window.addEventListener('error', onError)
  window.addEventListener('unhandledrejection', onRejection)
  return () => {
    window.removeEventListener('error', onError)
    window.removeEventListener('unhandledrejection', onRejection)
  }
}
