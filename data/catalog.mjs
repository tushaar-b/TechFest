import { normalizeScheme } from '../shared/catalog.mjs'
import { catalog as baseline } from './baseline.mjs'

const expansions = import.meta.glob('./expansion/*.mjs', { eager: true })
export const catalog = [...baseline, ...Object.values(expansions).flatMap(module => module.schemes)].map(normalizeScheme)
