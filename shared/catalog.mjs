export const categories = Object.freeze([
  'Education and scholarships',
  'Employment and skills',
  'Healthcare and insurance',
  'Women and child welfare',
  'Agriculture and rural development',
  'Financial assistance and pensions',
  'Housing and basic necessities',
  'Tamil Nadu welfare',
])

const delegatedPortals = new Set([
  'pmvidyalaxmi.co.in', 'www.pmvidyalaxmi.co.in',
  'www.ncs.gov.in', 'www.skillindiadigital.gov.in',
  'www.apprenticeshipindia.gov.in', 'www.jansuraksha.gov.in',
  'www.myscheme.gov.in', 'www.india.gov.in', 'www.indiapost.gov.in',
  'www.canarabank.com', 'canarabank.com', 'www.nabard.org', 'nabard.org',
  'maandhan.in', 'www.maandhan.in', 'pfrda.org.in', 'www.pfrda.org.in',
  'www.nha.gov.in', 'www.jeevanpramaan.gov.in',
])

export function officialUrl(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return undefined
    if (/\.(gov|nic)\.in$/.test(url.hostname) || delegatedPortals.has(url.hostname)) return url.href
    return undefined
  } catch {
    return undefined
  }
}

export function normalizeScheme(scheme) {
  if (scheme.category) {
    return { ...scheme, source: scheme.source ?? scheme.sources[0].url, documentsNote: scheme.documentsNote ?? '' }
  }
  const state = scheme.scope === 'Tamil Nadu'
  const unknown = scheme.rules.some(rule => rule.operator === 'unknown')
  const gaps = [
    ...(!scheme.documentsComplete ? ['The complete document requirements depend on the official portal or institution.'] : []),
    ...(unknown ? ['An eligibility condition needs official confirmation.'] : []),
  ]
  const titles = {
    'pudhumai-penn': 'Moovalur Ramamirtham Ammaiyar Higher Education Assurance Scheme (Pudhumai Penn)',
    'tamil-pudhalvan': 'Tamil Pudhalvan Scheme',
    'pm-usp-csss': 'PM-USP Central Sector Scheme of Scholarship for College and University Students',
    'pm-vidyalaxmi': 'Pradhan Mantri Vidyalaxmi (PM-Vidyalaxmi) Scheme',
    'pm-usp-csis': 'PM-USP Central Sector Interest Subsidy Scheme',
  }
  return {
    ...scheme,
    officialName: titles[scheme.id] ?? scheme.title,
    description: scheme.summary,
    category: state ? 'Tamil Nadu welfare' : 'Education and scholarships',
    subcategory: scheme.type,
    scope: state ? 'State' : 'Central',
    states: state ? ['tamil-nadu'] : ['all'],
    beneficiaries: [
      scheme.id === 'pudhumai-penn' ? 'Girl students from qualifying Tamil Nadu schools'
        : scheme.id === 'tamil-pudhalvan' ? 'Boy students from qualifying Tamil Nadu schools'
          : 'College and higher-education students',
    ],
    sources: [...new Set([scheme.source, ...scheme.rules.map(rule => rule.source)])].map((url, index) => ({ url, label: index === 0 ? 'Scheme guidance' : 'Additional official guidance' })),
    requirements: {
      age: null,
      income: ['pm-usp-csss', 'pm-usp-csis'].includes(scheme.id) ? 'Gross family income up to ₹4.5 lakh per year.' : null,
      education: scheme.rules.filter(rule => ['firstDegree', 'csssCourse', 'listedAdmission', 'qualifyingLoan'].includes(rule.field)).map(rule => rule.explanation).join(' ') || null,
      occupation: null,
    },
    completeness: { status: gaps.length ? 'partial' : 'verified', gaps },
  }
}

export function filterSchemes(catalog, { query = '', category = '', state = '', scope = '' } = {}) {
  const words = query.toLocaleLowerCase('en-IN').trim().split(/\s+/).filter(Boolean)
  return catalog.filter(scheme => {
    if (category && scheme.category !== category) return false
    if (scope && scheme.scope !== scope) return false
    if (state && !scheme.states.includes('all') && !scheme.states.includes(state)) return false
    if (words.length === 0) return true
    const text = [scheme.title, scheme.officialName, scheme.summary, scheme.subcategory, scheme.category, ...scheme.beneficiaries]
      .join(' ').toLocaleLowerCase('en-IN')
    return words.every(word => text.includes(word))
  })
}
