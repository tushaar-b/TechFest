import { regions } from './geography.mjs'

const yesNo = Object.freeze(['yes', 'no'])
const binaryFields = [
  'student', 'firstDegree', 'classRank', 'csssCourse', 'noOtherAid', 'noGap', 'listedAdmission', 'qualifyingLoan',
  'unemployed', 'firstJob', 'rural', 'disability', 'widow', 'femaleHead', 'farmer', 'landholder',
  'hasBankAccount', 'hasPuccaHome', 'isRegisteredWorker', 'isApprentice', 'hasExistingAid', 'isPregnant',
  'indianCitizen', 'incomeTaxPayer', 'belowPovertyLine', 'hasLpgConnection', 'hasToilet',
]

const incomeRanges = {
  'up-to-1': [0, 100000],
  '1-to-2.5': [100001, 250000],
  'up-to-2.5': [0, 250000],
  '2.5-to-3': [250001, 300000],
  '3-to-4.5': [300001, 450000],
  '4.5-to-5': [450001, 500000],
  '2.5-to-5': [250001, 500000],
  '5-to-8': [500001, 800000],
  '8-to-15': [800001, 1500000],
  '15-to-18': [1500001, 1800000],
  'over-18': [1800001, Infinity],
  'over-8': [800001, Infinity],
}

export const numericFields = Object.freeze({ ageYears: [0, 120] })
export const choices = Object.freeze({
  ...Object.fromEntries(binaryFields.map(field => [field, yesNo])),
  state: [...regions.map(([id]) => id), 'other'],
  age: ['under-18', '18-21', '22-25', '26-plus'],
  education: ['no-formal', 'school', 'diploma', 'degree', 'postgraduate', 'other'],
  occupation: ['student', 'employed', 'self-employed', 'seeking-work', 'farmer', 'wage-worker', 'retired', 'homemaker', 'other'],
  income: Object.keys(incomeRanges),
  gender: ['female', 'male', 'other'],
  schoolPath: ['government', 'aided-tamil', 'other'],
  socialCategory: ['sc', 'st', 'obc', 'ebc', 'dnt', 'ews', 'other'],
})

export function validateProfile(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const profile = Object.create(null)
  for (const [field, answer] of Object.entries(value)) {
    if (!Object.hasOwn(choices, field) && !Object.hasOwn(numericFields, field)) return null
    if (answer === 'unknown') continue
    if (Object.hasOwn(numericFields, field)) {
      const number = typeof answer === 'string' && /^\d{1,3}$/.test(answer) ? Number(answer) : answer
      const [minimum, maximum] = numericFields[field]
      if (!Number.isInteger(number) || number < minimum || number > maximum) return null
      profile[field] = number
    } else {
      if (!choices[field].includes(answer)) return null
      profile[field] = answer
    }
  }
  return profile
}

const compare = {
  lte: (number, limit) => number <= limit,
  gte: (number, limit) => number >= limit,
  lt: (number, limit) => number < limit,
  gt: (number, limit) => number > limit,
}

function profileAnswer(profile, field) {
  if (field === 'farmer' && profile.occupation === 'farmer') return profile.farmer ?? 'yes'
  if (field === 'unemployed' && profile.occupation === 'seeking-work') return profile.unemployed ?? 'yes'
  if (field === 'student' && profile.occupation === 'student') return profile.student ?? 'yes'
  return profile[field]
}

export function ruleOutcome(rule, profile) {
  if (rule.operator === 'unknown') return 'unknown'
  if (rule.operator === 'all' || rule.operator === 'any') {
    const outcomes = rule.conditions.map(condition => ruleOutcome(condition, profile))
    if (rule.operator === 'all' && outcomes.includes('fail')) return 'fail'
    if (rule.operator === 'any' && outcomes.includes('pass')) return 'pass'
    if (outcomes.includes('unknown')) return 'unknown'
    return rule.operator === 'all' ? 'pass' : 'fail'
  }
  const answer = profileAnswer(profile, rule.field)
  if (answer === undefined || answer === 'unknown' || (rule.field === 'state' && answer === 'other')) return 'unknown'
  if (rule.operator === 'eq') return answer === rule.value ? 'pass' : 'fail'
  if (rule.operator === 'in') return rule.value.includes(answer) ? 'pass' : 'fail'
  const range = rule.field === 'income' ? incomeRanges[answer] : typeof answer === 'number' ? [answer, answer] : undefined
  if (!range || !Object.hasOwn(compare, rule.operator)) return 'unknown'
  const low = compare[rule.operator](range[0], rule.value)
  const high = compare[rule.operator](range[1], rule.value)
  return low !== high ? 'unknown' : low ? 'pass' : 'fail'
}

export function applicabilityRule(scheme) {
  return scheme.states?.length && !scheme.states.includes('all')
    ? { field: 'state', operator: 'in', value: scheme.states, explanation: 'The programme applies in the listed states or union territories.', source: scheme.source }
    : null
}

export function matchSchemes(catalog, profile) {
  return catalog.map(scheme => {
    const geographic = applicabilityRule(scheme)
    const rules = geographic ? [geographic, ...scheme.rules] : scheme.rules
    const reasons = rules.map(rule => ({
      text: rule.explanation,
      outcome: ruleOutcome(rule, profile),
      source: rule.source,
    }))
    let status = scheme.completeness?.status === 'verified' ? 'eligible' : 'potential'
    if (!reasons.length || reasons.some(reason => reason.outcome === 'unknown')) status = 'insufficient'
    if (reasons.some(reason => reason.outcome === 'fail')) status = 'ineligible'
    return { id: scheme.id, status, reasons }
  })
}

export function recommendSchemes(matches, catalog, category, limit = 4) {
  const byId = new Map(catalog.map(scheme => [scheme.id, scheme]))
  return matches
    .filter(match => match.status !== 'ineligible' && (match.status !== 'insufficient' || match.reasons.some(reason => reason.outcome === 'pass')))
    .map(match => ({
      match,
      score: (match.status === 'eligible' ? 10 : match.status === 'potential' ? 7 : 0)
        + (category && byId.get(match.id)?.category === category ? 5 : 0)
        + match.reasons.filter(reason => reason.outcome === 'pass').length / Math.max(1, match.reasons.length),
    }))
    .sort((first, second) => second.score - first.score)
    .slice(0, limit)
    .map(({ match }) => match)
}

export function documentStatus(document, profile = {}) {
  if (!document.when) return document.required ? 'required' : 'optional'
  const outcome = ruleOutcome(document.when, profile)
  if (outcome === 'unknown') return 'confirm'
  if (outcome === 'fail') return 'not-applicable'
  return 'required'
}

export function documentReadiness(scheme, checked, profile = {}) {
  const required = scheme.documents.filter(document => documentStatus(document, profile) === 'required')
  const completed = required.filter(document => checked.includes(document.id)).length
  const available = scheme.documentsComplete && required.length > 0 && !scheme.documents.some(document => documentStatus(document, profile) === 'confirm')
  return { completed, total: required.length, percent: available ? Math.round(completed / required.length * 100) : null }
}
