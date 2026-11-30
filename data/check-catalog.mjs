import { readCatalog } from './read-catalog.mjs'
import { validateCatalog, catalogUrls } from './validate.mjs'
import { officialUrl } from '../shared/catalog.mjs'

const catalog = await readCatalog()
const errors = validateCatalog(catalog)
if (errors.length) {
  for (const error of errors) console.error(error)
  process.exit(1)
}
const verified = catalog.filter(scheme => scheme.completeness.status === 'verified').length
const urls = catalogUrls(catalog)
console.log(`${catalog.length} schemes, ${verified} source-complete, ${catalog.length - verified} with published gaps, ${urls.size} distinct official links.`)

if (process.argv.includes('--links')) {
  async function probe(url) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(7000), headers: { 'User-Agent': 'Mozilla/5.0' } })
        await response.body?.cancel()
        if (!officialUrl(response.url)) return { pass: false, status: 'non-government redirect' }
        if (response.ok) return { pass: true, status: response.status }
        if (response.status === 404 || response.status === 410 || attempt === 1) return { pass: false, status: response.status }
      } catch (error) {
        if (attempt === 1) return { pass: false, status: error.cause?.code ?? error.name }
      }
    }
  }
  const entries = [...urls]
  const failures = []
  let next = 0
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (next < entries.length) {
      const [url, schemes] = entries[next++]
      const result = await probe(url)
      if (!result.pass) failures.push({ url, ...result, ...schemes })
    }
  }))
  console.log(`HTTP check: ${entries.length - failures.length} passed, ${failures.length} require follow-up.`)
  for (const failure of failures) console.error(JSON.stringify(failure))
  if (failures.length) process.exitCode = 2
}
