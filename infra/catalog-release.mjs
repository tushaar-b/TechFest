import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { setTimeout } from 'node:timers/promises'
import { readCatalog } from '../data/read-catalog.mjs'
import { validateCatalog } from '../data/validate.mjs'

const [table, command, requestedRevision] = process.argv.slice(2)
if (!/^[A-Za-z0-9_.-]{3,255}$/.test(table ?? '') || !['stage', 'activate', 'inspect', 'rollback'].includes(command ?? '')) {
  console.error('Usage: npm run catalog:release -- <table> <stage|activate|inspect|rollback> [revision]')
  process.exit(2)
}

const liveKey = '__catalog_active'
const archiveKey = revision => `__catalog_release_${revision}`
function dynamo(action, ...args) {
  const output = execFileSync('aws', [
    'dynamodb', action, '--profile', 'haqcheck', '--region', 'ap-southeast-2',
    '--output', 'json', '--no-cli-pager', ...args,
  ], { encoding: 'utf8', timeout: 35000 })
  return output.trim() ? JSON.parse(output) : {}
}

function get(key) {
  return dynamo('get-item', '--table-name', table, '--consistent-read', '--key', JSON.stringify({ id: { S: key } })).Item
}

async function write(request) {
  const temporary = await mkdtemp(join(tmpdir(), 'haqcheck-release-'))
  try {
    const filename = join(temporary, 'batch.json')
    await writeFile(filename, JSON.stringify({ [table]: [request] }), { mode: 0o600 })
    for (let attempt = 0; attempt < 5; attempt++) {
      const result = dynamo('batch-write-item', '--request-items', pathToFileURL(filename).href)
      if (!result.UnprocessedItems?.[table]?.length) return
      await setTimeout(250 * 2 ** attempt)
    }
    throw new Error('DynamoDB did not process the release item. Retry the same command.')
  } finally {
    await rm(temporary, { recursive: true, force: true })
  }
}
const put = Item => write({ PutRequest: { Item } })
const record = (id, revision, payload) => ({
  id: { S: id }, revision: { S: revision }, payload: { S: payload },
})
const hash = payload => createHash('sha256').update(payload).digest('hex').slice(0, 20)

if (command === 'stage') {
  const catalog = await readCatalog()
  const errors = validateCatalog(catalog)
  if (errors.length) throw new Error(errors.join('\n'))
  const payload = JSON.stringify(catalog)
  if (Buffer.byteLength(payload) > 375 * 1024) throw new Error('Catalog exceeds safe DynamoDB item size.')
  const revision = hash(payload)
  await put(record(archiveKey(revision), revision, payload))
  const saved = get(archiveKey(revision))
  if (saved?.payload?.S !== payload) throw new Error('Could not verify staged catalog contents.')
  console.log(JSON.stringify({ revision, count: catalog.length, sizeBytes: Buffer.byteLength(payload) }))
} else if (command === 'inspect') {
  const item = get(liveKey)
  console.log(JSON.stringify({ revision: item?.revision?.S ?? 'baseline', count: item ? JSON.parse(item.payload.S).length : null }))
} else if (command === 'rollback' && requestedRevision === 'baseline') {
  await write({ DeleteRequest: { Key: { id: { S: liveKey } } } })
  if (get(liveKey)) throw new Error('Could not verify baseline restoration.')
  console.log('Baseline catalog restored.')
} else {
  if (!/^[a-f0-9]{20}$/.test(requestedRevision ?? '')) throw new Error('Use the staged revision ID.')
  const archived = get(archiveKey(requestedRevision))
  const payload = archived?.payload?.S
  if (!payload || hash(payload) !== requestedRevision) throw new Error('Staged revision is missing or damaged.')
  const previous = get(liveKey)?.revision?.S ?? 'baseline'
  await put(record(liveKey, requestedRevision, payload))
  if (get(liveKey)?.revision?.S !== requestedRevision) throw new Error('Could not verify active revision.')
  console.log(JSON.stringify({ active: requestedRevision, previous, count: JSON.parse(payload).length }))
}
