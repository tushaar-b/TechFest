import { matchSchemes, type Match, type Profile, type Scheme } from '../shared/matching.mjs'
export { officialUrl } from '../shared/catalog.mjs'

export const demoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '')
type CatalogResponse = { schemes: Scheme[]; revision: string }
type MatchResponse = { matches: Match[]; revision: string }

async function request<T>(path: string, profile?: Profile): Promise<T> {
  if (!configuredBase) throw new Error('The live scheme service is not configured for this build.')
  const response = await fetch(configuredBase + path + '?v=2', {
    signal: AbortSignal.timeout(12000),
    ...(profile ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) } : {}),
  })
  if (!response.ok) throw new Error('The scheme service is temporarily unavailable. Please try again.')
  return response.json()
}

export async function getCatalog(): Promise<CatalogResponse> {
  if (import.meta.env.VITE_DEMO_MODE === 'true') {
    const { catalog } = await import('../data/catalog.mjs')
    return { schemes: catalog, revision: 'local' }
  }
  return request<CatalogResponse>('/schemes')
}

export async function getMatches(profile: Profile): Promise<MatchResponse> {
  if (import.meta.env.VITE_DEMO_MODE === 'true') {
    const { catalog } = await import('../data/catalog.mjs')
    return { matches: matchSchemes(catalog, profile), revision: 'local' }
  }
  return request<MatchResponse>('/match', profile)
}
