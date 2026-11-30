import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { catalog } from '../data/baseline.mjs'

const [table] = process.argv.slice(2)
if (!table || !/^[A-Za-z0-9_.-]{3,255}$/.test(table)) {
  console.error('Usage: npm run seed -- <catalog-table-name>')
  process.exit(2)
}

const temporary = await mkdtemp(join(tmpdir(), 'haqcheck-seed-'))
const filename = resolve(temporary, 'catalog.json')
try {
  let items = catalog.map((scheme, index) => ({
    PutRequest: { Item: { id: { S: scheme.id }, sortOrder: { N: String(index) }, scheme: { S: JSON.stringify(scheme) } } },
  }))
  for (let attempt = 0; items.length && attempt < 5; attempt += 1) {
    await writeFile(filename, JSON.stringify({ [table]: items }), { mode: 0o600 })
    const output = execFileSync('aws', [
      'dynamodb', 'batch-write-item', '--profile', 'haqcheck', '--region', 'ap-southeast-2',
      '--request-items', pathToFileURL(filename).href, '--no-cli-pager', '--output', 'json',
    ], { encoding: 'utf8', timeout: 30000 })
    items = JSON.parse(output).UnprocessedItems?.[table] ?? []
    if (items.length) await new Promise(done => setTimeout(done, 250 * (2 ** attempt)))
  }
  if (items.length) throw new Error('Some rows were not written. Retry the same seed command.')
  console.log(`Seeded ${catalog.length} schemes.`)
} finally {
  await rm(temporary, { recursive: true, force: true })
}
