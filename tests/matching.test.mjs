import assert from 'node:assert/strict'
import test from 'node:test'
import { readCatalog } from '../data/read-catalog.mjs'
import { filterSchemes, officialUrl } from '../shared/catalog.mjs'
import { choices, documentReadiness, documentStatus, matchSchemes, recommendSchemes, ruleOutcome, validateProfile } from '../shared/matching.mjs'
import { createHandler } from '../backend/handler.mjs'

const catalog = await readCatalog()
const incomeTest = { field: 'income', operator: 'lte', value: 450000 }
const tamilStudent = { state: 'tamil-nadu', gender: 'female', schoolPath: 'government', firstDegree: 'yes', student: 'yes', income: 'up-to-2.5' }

test('income bands only pass when every value satisfies the limit', () => {
  assert.equal(ruleOutcome(incomeTest, { income: 'up-to-2.5' }), 'pass')
  assert.equal(ruleOutcome(incomeTest, { income: '2.5-to-5' }), 'unknown')
  assert.equal(ruleOutcome(incomeTest, { income: '5-to-8' }), 'fail')
  assert.equal(ruleOutcome(incomeTest, {}), 'unknown')
  assert.equal(ruleOutcome({ ...incomeTest, value: 800000 }, { income: '5-to-8' }), 'pass')
  assert.equal(ruleOutcome({ ...incomeTest, operator: 'lt', value: 800000 }, { income: '5-to-8' }), 'unknown')
  assert.equal(ruleOutcome({ ...incomeTest, operator: 'gte', value: 500001 }, { income: '5-to-8' }), 'pass')
  assert.equal(ruleOutcome({ ...incomeTest, operator: 'gt', value: 500001 }, { income: '5-to-8' }), 'unknown')
})

test('contrasting profiles change outcomes and unresolved criteria remain visible', () => {
  const first = Object.fromEntries(matchSchemes(catalog, tamilStudent).map(match => [match.id, match]))
  const second = Object.fromEntries(matchSchemes(catalog, { ...tamilStudent, gender: 'male', listedAdmission: 'yes' }).map(match => [match.id, match]))
  assert.equal(first['pudhumai-penn'].status, 'eligible')
  assert.equal(first['tamil-pudhalvan'].status, 'ineligible')
  assert.equal(second['tamil-pudhalvan'].status, 'eligible')
  assert.equal(second['pudhumai-penn'].status, 'ineligible')
  assert.equal(second['pm-vidyalaxmi'].status, 'insufficient')
  assert.equal(matchSchemes(catalog, {}).every(match => match.status === 'insufficient'), true)
  assert.ok(second['pm-vidyalaxmi'].reasons.every(reason => reason.text && reason.source))
})

test('data-driven rules distinguish farmer, youth and incomplete profiles', () => {
  const scheme = {
    id: 'test-farmer', states: ['tamil-nadu'], completeness: { status: 'verified' },
    rules: [
      { field: 'occupation', operator: 'eq', value: 'farmer', explanation: 'Farming is required.', source: 'https://agri.tn.gov.in/' },
      { field: 'ageYears', operator: 'gte', value: 18, explanation: 'Applicants are adults.', source: 'https://agri.tn.gov.in/' },
      { field: 'income', operator: 'lte', value: 500000, explanation: 'Income ceiling applies.', source: 'https://agri.tn.gov.in/' },
    ],
  }
  const evaluate = profile => matchSchemes([scheme], profile)[0].status
  assert.equal(evaluate({ state: 'tamil-nadu', occupation: 'farmer', ageYears: 35, income: '2.5-to-3' }), 'eligible')
  assert.equal(evaluate({ state: 'tamil-nadu', occupation: 'seeking-work', ageYears: 22, income: '1-to-2.5' }), 'ineligible')
  assert.equal(evaluate({ state: 'tamil-nadu', occupation: 'farmer', ageYears: 35 }), 'insufficient')
  assert.equal(evaluate({ state: 'maharashtra', occupation: 'farmer', ageYears: 35, income: '2.5-to-3' }), 'ineligible')
  assert.equal(evaluate({ occupation: 'farmer', ageYears: 35, income: '2.5-to-3' }), 'insufficient')
  assert.equal(matchSchemes([{ ...scheme, completeness: { status: 'partial' } }], { state: 'tamil-nadu', occupation: 'farmer', ageYears: 35, income: '2.5-to-3' })[0].status, 'potential')
  const tamilSchemes = filterSchemes(catalog, { category: 'Tamil Nadu welfare', state: 'tamil-nadu' })
  assert.ok(tamilSchemes.some(item => item.id === 'pudhumai-penn'))
  assert.ok(tamilSchemes.some(item => item.id === 'tamil-pudhalvan'))
  assert.equal(filterSchemes(catalog, { scope: 'Central', state: 'tamil-nadu' }).every(scheme => scheme.scope === 'Central'), true)
  const ranked = recommendSchemes(matchSchemes(catalog, tamilStudent), catalog, 'Tamil Nadu welfare')
  assert.ok(ranked.length <= 4)
  assert.ok(ranked.some(result => result.id === 'pudhumai-penn'))
  assert.ok(ranked.every(result => result.status !== 'ineligible'))
})

test('readiness ignores conditional checks and handles incomplete or empty documents', () => {
  const scheme = { ...catalog[0], documents: [...catalog[0].documents, { id: 'optional', required: false }] }
  assert.deepEqual(documentReadiness(scheme, ['optional', 'school', 'school'], tamilStudent), { completed: 1, total: 6, percent: 17 })
  assert.equal(documentReadiness({ ...scheme, documentsComplete: false }, ['school']).percent, null)
  assert.equal(documentReadiness({ ...scheme, documents: [] }, []).percent, null)
  const conditional = { id: 'adult-proof', name: 'Adult age proof', required: true, when: { field: 'ageYears', operator: 'gte', value: 18 } }
  assert.equal(documentStatus(conditional, { ageYears: 18 }), 'required')
  assert.equal(documentStatus(conditional, { ageYears: 16 }), 'not-applicable')
  assert.equal(documentStatus(conditional, {}), 'confirm')
})

test('catalog has unique records and public HTTPS government sources', () => {
  assert.equal(catalog.length, new Set(catalog.map(scheme => scheme.id)).size)
  for (const scheme of catalog) {
    assert.match(scheme.checkedOn, /^\d{4}-\d{2}-\d{2}$/)
    for (const link of [scheme.official, scheme.source, ...scheme.rules.map(rule => rule.source)]) {
      const url = new URL(link)
      assert.equal(url.protocol, 'https:')
      assert.ok(officialUrl(link))
    }
    const checkRule = rule => {
      if (rule.operator === 'unknown') return
      if (rule.conditions) return rule.conditions.forEach(checkRule)
      if (['lte', 'gte', 'lt', 'gt'].includes(rule.operator)) return
      assert.ok(Object.hasOwn(choices, rule.field))
      if (rule.operator === 'eq') assert.ok(choices[rule.field].includes(rule.value))
      if (rule.operator === 'in') assert.ok(rule.value.every(value => choices[rule.field].includes(value)))
    }
    scheme.rules.forEach(checkRule)
  }
})

test('validation rejects extra fields, sensitive strings and prototype keys', () => {
  for (const input of [null, [], { aadhaar: '1234' }, { age: 19 }, { state: 'exact address' }, JSON.parse('{"__proto__":{}}')]) {
    assert.equal(validateProfile(input), null)
  }
  assert.equal(Object.keys(validateProfile({ state: 'unknown' })).length, 0)
})

const request = (method, path, body, extra = {}) => ({
  requestContext: { http: { method } },
  rawPath: path, headers: { 'content-type': 'application/json' }, body, ...extra,
})

test('API reads versioned catalog, matches in memory and excludes the profile from responses', async () => {
  const handler = createHandler({ readCatalog: async () => ({ schemes: catalog, revision: 'test' }) })
  assert.equal((await handler(request('GET', '/health'))).statusCode, 200)
  assert.equal(JSON.parse((await handler(request('GET', '/schemes'))).body).schemes.length, catalog.length)
  const response = await handler(request('POST', '/match', JSON.stringify(tamilStudent)))
  assert.equal(response.statusCode, 200)
  assert.deepEqual(Object.keys(JSON.parse(response.body)), ['matches'])
  assert.equal(response.headers['cache-control'], 'no-store')
})

test('API rejects invalid request bodies and returns a generic catalog error', async () => {
  let failureCount = 0
  const handler = createHandler({
    readCatalog: async () => { throw new Error('Private database diagnostic') },
    reportError: () => { failureCount += 1 },
  })
  for (const [event, code] of [
    [request('POST', '/match', '{}', { headers: {} }), 415],
    [request('POST', '/match', '{}'.repeat(1200)), 413],
    [request('POST', '/match', '{'), 400],
    [request('POST', '/match', '{"postcode":"123456"}'), 400],
    [request('POST', '/unknown', '{}'), 404],
  ]) assert.equal((await handler(event)).statusCode, code)
  const unavailable = await handler(request('GET', '/schemes'))
  assert.equal(unavailable.statusCode, 503)
  assert.equal(failureCount, 1)
  assert.doesNotMatch(unavailable.body, /diagnostic/)
})
