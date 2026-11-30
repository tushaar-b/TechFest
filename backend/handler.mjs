import { matchSchemes, validateProfile } from '../shared/matching.mjs'

const maxProfileBytes = 2048
const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }
const json = (statusCode, body) => ({ statusCode, headers, body: JSON.stringify(body) })

export function createHandler({ readCatalog, reportError = () => {} }) {
  return async function handler(event) {
    const method = event.requestContext?.http?.method
    const path = event.rawPath
    if (method === 'GET' && path === '/health') return json(200, { status: 'ok' })
    const isCatalog = method === 'GET' && path === '/schemes'
    const isMatch = method === 'POST' && path === '/match'
    if (!isCatalog && !isMatch) return json(404, { error: 'Route not found' })

    let profile
    if (isMatch) {
      if (String(event.headers?.['content-type'] ?? '').split(';')[0].trim().toLowerCase() !== 'application/json') {
        return json(415, { error: 'Send a JSON request' })
      }
      if (typeof event.body !== 'string') return json(400, { error: 'A profile object is required' })
      if (Buffer.byteLength(event.body) > (event.isBase64Encoded ? Math.ceil(maxProfileBytes / 3) * 4 : maxProfileBytes)) {
        return json(413, { error: 'Request is too large' })
      }
      const body = event.isBase64Encoded ? Buffer.from(event.body, 'base64') : Buffer.from(event.body)
      if (body.length > maxProfileBytes) return json(413, { error: 'Request is too large' })
      try {
        profile = validateProfile(JSON.parse(body.toString('utf8')))
      } catch {
        return json(400, { error: 'Invalid JSON' })
      }
      if (!profile) return json(400, { error: 'Profile includes unsupported fields or answers' })
    }

    try {
      const version = event.queryStringParameters?.v === '2' ? '2' : '1'
      const { schemes, revision } = await readCatalog(version)
      if (isCatalog) return json(200, version === '2' ? { schemes, revision } : { schemes })
      const matches = matchSchemes(schemes, profile)
      if (version === '2') return json(200, { matches, revision })
      return json(200, { matches: matches.map(match => ({
        ...match,
        status: { eligible: 'potential', potential: 'potential', insufficient: 'unknown', ineligible: 'mismatch' }[match.status],
      })) })
    } catch {
      reportError()
      return json(503, { error: 'Scheme catalog is temporarily unavailable' })
    }
  }
}
