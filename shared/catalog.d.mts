import type { Scheme } from './matching.mjs'
export const categories: readonly string[]
export function officialUrl(value: string): string | undefined
export function normalizeScheme(scheme: unknown): Scheme
export function filterSchemes(catalog: Scheme[], filters?: { query?: string; category?: string; state?: string; scope?: string }): Scheme[]
