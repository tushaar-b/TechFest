import { categories, officialUrl } from '../shared/catalog.mjs'
import { regionNames } from '../shared/geography.mjs'
import { choices, numericFields } from '../shared/matching.mjs'

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const compareOperators = ['lte', 'gte', 'lt', 'gt']
const asTitle = title => title.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const text = value => typeof value === 'string' && value.trim().length > 0
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value

function validateRule(rule, context, report) {
  if (!text(rule.explanation) || !officialUrl(rule.source)) report(`${context}: needs an explanation and official source`)
  if (['any', 'all'].includes(rule.operator)) {
    if (!Array.isArray(rule.conditions) || rule.conditions.length < 2) report(`${context}: group needs two or more conditions`)
    else rule.conditions.forEach((child, index) => validateRule(child, `${context}.${index}`, report))
    return
  }
  if (rule.operator === 'unknown') return
  if (compareOperators.includes(rule.operator)) {
    if (!(rule.field === 'income' || Object.hasOwn(numericFields, rule.field)) || !Number.isFinite(rule.value)) {
      report(`${context}: numeric comparison needs a defined numeric field and threshold`)
    }
    return
  }
  if (!['eq', 'in'].includes(rule.operator)) {
    report(`${context}: unsupported operator ${rule.operator}`)
    return
  }
  const values = rule.operator === 'eq' ? [rule.value] : rule.value
  const allowed = choices[rule.field]
  const valid = Array.isArray(values) && values.length && values.every(value => (
    allowed?.includes(value) || (Object.hasOwn(numericFields, rule.field) && Number.isInteger(value))
  ))
  if (!valid) report(`${context}: invalid ${rule.field} comparison value (${JSON.stringify(values)})`)
}

export function validateCatalog(catalog) {
  const errors = []
  const schemeIds = new Set()
  const schemeNames = new Set()

  for (const scheme of catalog) {
    const report = message => errors.push(`${scheme.id ?? 'missing id'}: ${message}`)
    if (!slug.test(scheme.id ?? '') || schemeIds.has(scheme.id)) report('invalid or duplicate ID')
    schemeIds.add(scheme.id)
    for (const field of ['title', 'summary', 'description', 'category', 'subcategory', 'type', 'benefit', 'window', 'next']) {
      if (!text(scheme[field])) report(`missing ${field}`)
    }
    const name = text(scheme.officialName ?? scheme.title) ? asTitle(scheme.officialName ?? scheme.title) : ''
    if (!name || schemeNames.has(name)) report('invalid or duplicate official name')
    schemeNames.add(name)
    if (!categories.includes(scheme.category)) report('unrecognised category')
    if (!['Central', 'State'].includes(scheme.scope)) report('government classification must be Central or State')
    if (!Array.isArray(scheme.states) || !scheme.states.length || scheme.states.some(state => state !== 'all' && !Object.hasOwn(regionNames, state))
      || (scheme.states.includes('all') && (scheme.states.length !== 1 || scheme.scope === 'State'))
      || new Set(scheme.states).size !== scheme.states.length) report('invalid or duplicate states')
    if (!Array.isArray(scheme.beneficiaries) || !scheme.beneficiaries.length || !scheme.beneficiaries.every(text)) report('missing target beneficiaries')
    if (!officialUrl(scheme.official)) report(`unsupported application URL ${scheme.official}`)
    if (!officialUrl(scheme.source)) report(`unsupported main source ${scheme.source}`)
    if (!Array.isArray(scheme.sources) || !scheme.sources.length || scheme.sources.some(source => !officialUrl(source.url) || !text(source.label))) report('invalid cited sources')
    if (!date(scheme.checkedOn) || (scheme.closesOn !== undefined && !date(scheme.closesOn))) report('invalid review or closing date')
    for (const field of ['age', 'income', 'education', 'occupation']) {
      if (scheme.requirements?.[field] !== null && !text(scheme.requirements?.[field])) report(`missing ${field} requirements or explicit null`)
    }
    if (!['verified', 'partial'].includes(scheme.completeness?.status) || !Array.isArray(scheme.completeness?.gaps) || !scheme.completeness.gaps.every(text)) {
      report('invalid completeness metadata')
    } else if (scheme.completeness.status === 'verified' ? !scheme.documentsComplete || scheme.completeness.gaps.length > 0 : scheme.completeness.gaps.length === 0) {
      report('completeness status conflicts with known gaps')
    }
    if (!Array.isArray(scheme.rules) || !scheme.rules.length) report('missing eligibility rules')
    else scheme.rules.forEach((rule, index) => validateRule(rule, `rule ${index + 1}`, report))
    if (typeof scheme.documentsComplete !== 'boolean' || !Array.isArray(scheme.documents)) {
      report('missing document checklist and completeness')
    } else {
      const documents = new Set()
      for (const document of scheme.documents) {
        if (!text(document.id) || documents.has(document.id) || !text(document.name) || typeof document.required !== 'boolean') report('invalid or duplicate checklist item')
        documents.add(document.id)
        if (document.when) validateRule(document.when, `document ${document.id}`, report)
      }
    }
  }
  return errors
}

const ruleUrls = rule => [rule.source, ...(rule.conditions ?? []).flatMap(ruleUrls)]
export function catalogUrls(catalog) {
  const urls = new Map()
  for (const scheme of catalog) {
    const links = [
      scheme.official, scheme.source, ...scheme.sources.map(source => source.url),
      ...scheme.rules.flatMap(ruleUrls), ...scheme.documents.flatMap(document => document.when ? ruleUrls(document.when) : []),
    ]
    for (const value of links) {
      const url = officialUrl(value)
      if (!url) continue
      const entry = urls.get(url) ?? { applicationFor: [], citedBy: [] }
      if (officialUrl(scheme.official) === url && !entry.applicationFor.includes(scheme.id)) entry.applicationFor.push(scheme.id)
      if (!entry.citedBy.includes(scheme.id)) entry.citedBy.push(scheme.id)
      urls.set(url, entry)
    }
  }
  return urls
}
