import 'server-only'

import { verifyVercelOidcToken } from '@vercel/oidc'
import { isTrackingOrigin, productionTrackingEnabled } from './environment'

const SOURCE_PROJECT_ID = 'prj_EHFI28tMUlIQsNguxjcKHPlLAlFE'
const SOURCE_OWNER_ID = 'team_0B8gWWIxT2hGVIJnK8CwanAi'
// Four 200-character UTF-8 labels can use up to 3,200 bytes.
const MAX_BODY_BYTES = 4096

const headers = { 'Cache-Control': 'private, no-store' }

export function projectionError(status: number, error: string) {
  return Response.json({ error }, { status, headers })
}

export function projectionReceipt(eventId: string) {
  return Response.json({ event_id: eventId, status: 'submitted_unverified' }, { status: 202, headers })
}

/**
 * Reads one event the production backend wants copied to Vercel Web Analytics.
 * Returns the error response when the caller or the body is not accepted.
 */
export async function readBackendProjection(
  request: Request,
  audience: string
): Promise<{ payload: unknown } | { error: Response }> {
  const reject = (status: number, error: string) => ({ error: projectionError(status, error) })

  if (!productionTrackingEnabled() || !isTrackingOrigin(request.url)) {
    return reject(403, 'tracking_environment_disabled')
  }

  const authorization = request.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ') || authorization.length > 16384) {
    return reject(401, 'unauthorized')
  }

  try {
    await verifyVercelOidcToken(authorization.slice(7), {
      audience,
      projectId: SOURCE_PROJECT_ID,
      ownerId: SOURCE_OWNER_ID,
      environment: 'production',
      algorithms: ['RS256'],
      requiredClaims: ['iss', 'aud', 'exp', 'iat', 'sub', 'project_id', 'owner_id', 'environment']
    })
  } catch {
    return reject(401, 'unauthorized')
  }

  if (request.headers.get('content-type')?.split(';', 1)[0]?.trim() !== 'application/json') {
    return reject(415, 'unsupported_media_type')
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    return reject(413, 'payload_too_large')
  }

  const body = await request.text()
  if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
    return reject(413, 'payload_too_large')
  }

  try {
    return { payload: JSON.parse(body) }
  } catch {
    return reject(400, 'invalid_json')
  }
}
