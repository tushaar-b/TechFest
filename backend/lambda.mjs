import { DynamoDBClient, ScanCommand } from '@aws-sdk/client-dynamodb'
import { normalizeScheme } from '../shared/catalog.mjs'
import { createHandler } from './handler.mjs'

const client = new DynamoDBClient({})
const table = process.env.SCHEME_TABLE

async function scanCatalog() {
  const baseline = []
  let live
  let cursor
  do {
    const page = await client.send(new ScanCommand({
      TableName: table,
      ProjectionExpression: 'id, scheme, sortOrder, payload, revision',
      FilterExpression: 'attribute_exists(sortOrder) OR id = :live',
      ExpressionAttributeValues: { ':live': { S: '__catalog_active' } },
      ExclusiveStartKey: cursor,
      ConsistentRead: true,
    }))
    for (const row of page.Items ?? []) {
      if (row.id.S === '__catalog_active') {
        live = { revision: row.revision.S, schemes: JSON.parse(row.payload.S) }
      } else {
        baseline.push({ order: Number(row.sortOrder.N), scheme: JSON.parse(row.scheme.S) })
      }
    }
    cursor = page.LastEvaluatedKey
  } while (cursor)
  if (!baseline.length) throw new Error('Catalog is unavailable')
  return {
    baseline: baseline.sort((first, second) => first.order - second.order).map(record => record.scheme),
    live,
  }
}

let cached
let loading
async function readCatalog(version) {
  if (!cached || cached.expires <= Date.now()) {
    loading ??= scanCatalog().then(catalog => {
      cached = { ...catalog, expires: Date.now() + 10000 }
    }).finally(() => { loading = undefined })
    await loading
  }
  if (version === '2') return cached.live ?? { revision: 'baseline', schemes: cached.baseline.map(normalizeScheme) }
  return { revision: 'baseline', schemes: cached.baseline }
}

export const handler = createHandler({ readCatalog, reportError: () => console.error('scheme_catalog_unavailable') })
