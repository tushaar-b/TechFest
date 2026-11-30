import { readdir } from 'node:fs/promises'
import { normalizeScheme } from '../shared/catalog.mjs'
import { catalog as baseline } from './baseline.mjs'

const dir = new URL('./expansion/', import.meta.url)
export const readCatalog = async () => {
  const filenames = (await readdir(dir)).filter(file => file.endsWith('.mjs')).sort()
  const parts = await Promise.all(filenames.map(file => import(new URL(file, dir))))
  return [...baseline, ...parts.flatMap(part => part.schemes)].map(normalizeScheme)
}
