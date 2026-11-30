import { useMemo, useState } from 'react'
import { ArrowRight, Compass as CompassIcon, FileCheck2, RotateCcw, Sparkles } from 'lucide-react'
import { choices, documentStatus, matchSchemes, numericFields, validateProfile, type Field, type Profile, type Scheme } from '../shared/matching.mjs'
import { categories } from '../shared/catalog.mjs'
import { baseQuestions, details, type Question } from './questions'
import { Blindspots } from './Blindspots'

const labels: Partial<Record<Field, string>> = {
  state: 'Home state', ageYears: 'Age in completed years', occupation: 'Main activity', income: 'Annual household income', education: 'Education level',
  student: 'Currently a student', unemployed: 'Currently looking for work', farmer: 'Engaged in farming', isPregnant: 'Pregnancy or recent childbirth pathway',
  gender: 'Applicant category', rural: 'Rural residence', disability: 'Government-recognised disability', socialCategory: 'Official social category',
  firstDegree: 'First higher education course', classRank: 'Class 12 percentile', csssCourse: 'Regular recognised course', noGap: 'No gap after Class 12', noOtherAid: 'No other scholarship or fee waiver',
  listedAdmission: 'Admission at a listed institution', qualifyingLoan: 'Qualifying education loan', firstJob: 'First qualifying formal job', landholder: 'Agricultural landholder',
  hasBankAccount: 'Bank or post office account', hasPuccaHome: 'Household owns a pucca home', hasLpgConnection: 'Household LPG connection', hasToilet: 'Household toilet',
  isRegisteredWorker: 'Registered worker', isApprentice: 'Registered apprentice', hasExistingAid: 'Received comparable aid before', widow: 'Widow applicant category', femaleHead: 'Woman-headed household',
  indianCitizen: 'Indian citizen', incomeTaxPayer: 'Income-tax payer', belowPovertyLine: 'Official BPL classification', schoolPath: 'School background',
}
const lifeEvents: { id: string; name: string; note: string; mapped: string[] }[] = [
  { id: 'college', name: 'Starting college', note: 'Scholarships, fee support and student assistance', mapped: ['Education and scholarships', 'Tamil Nadu welfare'] },
  { id: 'unemployment', name: 'Looking for work', note: 'Employment services, training and worker support', mapped: ['Employment and skills'] },
  { id: 'business', name: 'Starting a business', note: 'Enterprise, credit and livelihood programmes', mapped: ['Employment and skills', 'Financial assistance and pensions'] },
  { id: 'parenthood', name: 'Pregnancy or parenthood', note: 'Maternal health, nutrition and child welfare', mapped: ['Women and child welfare', 'Healthcare and insurance'] },
  { id: 'agriculture', name: 'Working in agriculture', note: 'Farmer support and rural development', mapped: ['Agriculture and rural development'] },
  { id: 'housing', name: 'Finding secure housing', note: 'Housing support and basic necessities', mapped: ['Housing and basic necessities'] },
  { id: 'health', name: 'Managing healthcare', note: 'Health cover and medical assistance', mapped: ['Healthcare and insurance'] },
  { id: 'hardship', name: 'Facing financial hardship', note: 'Income support, pensions and essential needs', mapped: ['Financial assistance and pensions', 'Housing and basic necessities'] },
  { id: 'retirement', name: 'Planning for retirement', note: 'Pensions and long-term financial support', mapped: ['Financial assistance and pensions'] },
]
const storageKey = 'haqcheck.compass.documents.v1'
const baselineKeys = ['state', 'ageYears', 'occupation', 'income', 'education'] as Field[]

function readStored(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch { return [] }
}
function keyFor(name: string) { return name.toLocaleLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() }

export function Compass({ schemes, profile, loading, error, retry, onAnswer, onEligibility, onPassport, onExplore }: { schemes: Scheme[]; profile: Profile; loading: boolean; error: string; retry: () => void; onAnswer: (field: Field, value: string) => void; onEligibility: () => void; onPassport: () => void; onExplore: (category: string) => void }) {
  const [scenario, setScenario] = useState<Profile>(() => ({ ...profile }))
  const [extraFields, setExtraFields] = useState<Field[]>([])
  const [selectedEvent, setSelectedEvent] = useState(lifeEvents[0].id)
  const [checked, setChecked] = useState<string[]>(readStored)
  const [storageError, setStorageError] = useState(false)
  const original = useMemo(() => matchSchemes(schemes, profile), [schemes, profile])
  const simulated = useMemo(() => matchSchemes(schemes, scenario), [schemes, scenario])
  const tally = (items: ReturnType<typeof matchSchemes>) => ({
    eligible: items.filter(item => item.status === 'eligible').length,
    potential: items.filter(item => item.status === 'potential').length,
    insufficient: items.filter(item => item.status === 'insufficient').length,
    ineligible: items.filter(item => item.status === 'ineligible').length,
  })
  const originalTally = tally(original)
  const simulatedTally = tally(simulated)
  const byOriginal = new Map(original.map(match => [match.id, match]))
  const changes = simulated.flatMap(next => {
    const before = byOriginal.get(next.id)
    if (!before || before.status === next.status) return []
    const scheme = schemes.find(item => item.id === next.id)
    if (!scheme) return []
    const changedReasons = next.reasons.flatMap((reason, i) => {
      const old = before.reasons[i]
      return old && old.outcome !== reason.outcome ? [{ ...reason, was: old.outcome }] : []
    })
    const newlyMatched = before.status === 'ineligible' && next.status !== 'ineligible'
    const noLongerMatched = before.status !== 'ineligible' && next.status === 'ineligible'
    return newlyMatched || noLongerMatched ? [{ scheme, before, next, changedReasons, direction: newlyMatched ? 'new' as const : 'lost' as const }] : []
  })
  const event = lifeEvents.find(item => item.id === selectedEvent) ?? lifeEvents[0]
  const matchesById = new Map(original.map(match => [match.id, match]))
  const eventSchemes = schemes.filter(scheme => event.mapped.includes(scheme.category)).slice(0, 4)
  const relevant = schemes.filter(scheme => {
    const match = matchesById.get(scheme.id)
    return match && match.status !== 'ineligible'
  })
  const docs = new Map<string, { name: string; requiredSchemes: Set<string>; uncertainSchemes: Set<string>; checked: boolean; schemes: Set<string>; complete: boolean }>()
  for (const scheme of relevant) for (const document of scheme.documents) {
    const status = documentStatus(document, profile)
    if (status !== 'required' && status !== 'confirm') continue
    const key = keyFor(document.name)
    const group = docs.get(key) ?? { name: document.name, requiredSchemes: new Set<string>(), uncertainSchemes: new Set<string>(), checked: checked.includes(key), schemes: new Set<string>(), complete: true }
    if (status === 'required') group.requiredSchemes.add(scheme.id)
    else group.uncertainSchemes.add(scheme.id)
    group.schemes.add(scheme.id)
    group.complete = group.complete && scheme.documentsComplete
    docs.set(key, group)
  }
  const documents = [...docs.entries()].map(([key, value]) => ({ key, ...value, required: value.requiredSchemes.size, uncertain: value.uncertainSchemes.size })).sort((a, b) => Number(a.checked) - Number(b.checked) || b.required - a.required || b.uncertain - a.uncertain)
  const ranked = documents.filter(document => !document.checked && document.required > 0)
  const nextAction = ranked[0]
  const readySchemes = relevant.filter(scheme => {
    const required = scheme.documents.filter(document => documentStatus(document, profile) === 'required')
    return required.length > 0 && required.every(document => checked.includes(keyFor(document.name)))
  }).length
  const canShowDifferences = Object.keys(profile).length > 0
  const questionMap = new Map<Field, Question>()
  for (const question of [...baseQuestions, ...details]) questionMap.set(question.field, question)
  const mainFields = [...baselineKeys, ...extraFields.filter(field => !baselineKeys.includes(field))]
  const used = new Set(mainFields)
  const availableFields = (Object.keys(choices) as Field[]).filter(field => !used.has(field) && labels[field])

  function setScenarioField(field: Field, value: string) {
    setScenario(previous => {
      const next = { ...previous }
      if (!value) delete next[field]
      else next[field] = field === 'ageYears' ? Number(value) : value
      return next
    })
  }
  function toggleDocument(key: string) {
    const next = checked.includes(key) ? checked.filter(item => item !== key) : [...checked, key]
    setChecked(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { setStorageError(true) }
  }
  function resetScenario() { setScenario({ ...profile }); setExtraFields([]) }
  function applyBaselineAnswer(field: Field, value: string) {
    const next = validateProfile({ ...profile, [field]: value })
    if (next) setScenario(next)
    onAnswer(field, value)
  }

  return <div className="compass-page">
    <section className="compass-intro shell">
      <p className="landing-eyebrow"><span /> Your Personal Welfare Intelligence Engine</p>
      <div className="compass-intro-grid"><div><h1 tabIndex={-1}>HaqCheck<br /><em>Compass.</em></h1><p>See how life changes could reshape your options, prepare documents across schemes, and find support through the moments that matter.</p></div>
        <div className="compass-note"><CompassIcon size={22} /><strong>One sourced catalogue.<br />A clearer next step.</strong><span>{loading ? 'Loading the scheme catalogue…' : error ? 'Scheme catalogue unavailable' : `${schemes.length} schemes · explanations from published rules`}</span></div></div>
      <p className="compass-advisory">Compass scenarios are hypothetical and advisory. Changing an answer here never changes your actual profile or establishes eligibility. Never provide inaccurate information in an application.</p>
    </section>

    <section className="compass-section shell" aria-labelledby="simulator-title">
      <div className="landing-section-label"><span>01 · WELFARE OPPORTUNITY SIMULATOR</span><i /></div>
      <div className="compass-section-head"><div><h2 id="simulator-title">What could change<br />your options?</h2><p>Adjust a scenario and compare it with your current answers. Matching runs on the same published scheme rules.</p></div><button className="landing-inline-link" onClick={resetScenario}><RotateCcw size={15} /> Reset to my answers</button></div>
      {error && <div className="compass-empty-profile" role="alert"><p>{error}</p><button className="button outline" onClick={retry}>Retry catalogue <ArrowRight size={16} /></button></div>}
      {!canShowDifferences && <div className="compass-empty-profile"><p>Answer the eligibility questions first. Then return here to explore a hypothetical change without replacing your answers.</p><button className="button outline" onClick={onEligibility}>Answer eligibility questions <ArrowRight size={16} /></button></div>}
      <div className="scenario-layout">
        <div className="scenario-editor"><h3>Change the scenario</h3><p>These temporary values are not submitted or saved.</p>
          {mainFields.map(field => {
            const question = questionMap.get(field)
            const value = scenario[field] === undefined ? '' : String(scenario[field])
            return <label className="scenario-field" key={field}><span>{labels[field] ?? question?.label ?? field}</span>
              {field in numericFields ? <input type="number" min={0} max={120} value={value} placeholder="Not provided" disabled={!canShowDifferences} onChange={e => setScenarioField(field, e.target.value)} /> : <select value={value} disabled={!canShowDifferences} onChange={e => setScenarioField(field, e.target.value)}><option value="">Not provided / unknown</option>{question?.options?.map(([id, text]) => <option key={id} value={id}>{text}</option>)}{!question?.options && (choices[field] ?? []).map(choice => <option key={choice} value={choice}>{choice}</option>)}<option value="unknown">Not sure</option></select>}
            </label>
          })}
          {availableFields.length > 0 && <label className="scenario-add"><span>Add another supported eligibility factor</span><select disabled={!canShowDifferences} value="" onChange={e => { const field = e.target.value as Field; if (field) setExtraFields(current => [...current, field]) }}><option value="">Choose a factor…</option>{availableFields.map(field => <option key={field} value={field}>{labels[field]}</option>)}</select></label>}
        </div>
        <div className="scenario-results"><div className="scenario-results-head"><span><Sparkles size={17} /> Comparison</span><span>Hypothetical</span></div>
          <div className="scenario-tallies" aria-label="Original and hypothetical match state counts">{([['Your answers', originalTally], ['Scenario', simulatedTally]] as const).map(([title, values]) => <div key={title}><strong>{title}</strong><span>{values.eligible} eligible · {values.potential} potential</span><span>{values.insufficient} need information · {values.ineligible} ineligible</span></div>)}</div>
          {loading ? <p className="compass-muted">Loading scheme rules…</p> : !canShowDifferences ? <p className="compass-muted">Add or answer your baseline details to see how matches move between the two profiles.</p> : changes.length === 0 ? <div className="compass-no-change"><strong>No match status changed yet.</strong><p>Try a different answer. Small changes may shift an explanation without changing the overall match state.</p></div> : <div className="scenario-changes">{changes.map(({ scheme, before, next, changedReasons, direction }) => <article className="scenario-change" key={scheme.id}><div><span className={direction === 'new' ? 'change-new' : 'change-lost'}>{direction === 'new' ? 'Newly matched' : 'No longer matched'}</span><h3>{scheme.title}</h3></div><p>{before.status} <ArrowRight size={14} /> {next.status}</p><ul>{changedReasons.map((reason, index) => <li key={index}>{reason.text}<small>Before: {reason.was} · Scenario: {reason.outcome}</small></li>)}</ul></article>)}</div>}
          <p className="compass-footnote">Only schemes moving to or from “ineligible” are listed here. Other status shifts can reflect missing published information, not a pass or failure.</p>
        </div>
      </div>
    </section>

    <section className="compass-section compass-doc-section" aria-labelledby="documents-title"><div className="shell">
      <div className="landing-section-label"><span>02 · SMART DOCUMENT IMPACT</span><i /></div>
      <div className="compass-section-head"><div><h2 id="documents-title">One checklist.<br />Many applications.</h2><p>Requirements are grouped only when their names match after punctuation and spacing normalization. Similar-sounding documents stay separate.</p></div><div className="document-impact-summary"><strong>{readySchemes} / {relevant.length}</strong><span>schemes with all known required items marked ready</span></div></div>
      {nextAction && <aside className="document-next-action"><FileCheck2 size={20} /><div><small>HIGHEST CURRENT IMPACT</small><strong>{nextAction.name}</strong><span>Marked required by {nextAction.required} matched {nextAction.required === 1 ? 'scheme' : 'schemes'} in this catalogue</span></div></aside>}
      <div className="compass-doc-list">{loading ? <p className="compass-muted">Loading document requirements…</p> : documents.length === 0 ? <p className="compass-muted">{error ? 'Document requirements are unavailable until the catalogue loads.' : 'No document requirements are linked to schemes matching your current answers. Complete more profile details to personalise this list.'}</p> : documents.map(document => <label key={document.key} className="compass-doc-row"><input type="checkbox" checked={document.checked || checked.includes(document.key)} onChange={() => toggleDocument(document.key)} /><span className="compass-doc-name"><strong>{document.name}</strong><small>{document.required} required · {document.uncertain} need confirmation{!document.complete ? ' · source list incomplete' : ''}</small></span><span className="compass-doc-impact">{document.schemes.size} {document.schemes.size === 1 ? 'scheme' : 'schemes'}</span></label>)}</div>
      {storageError && <p role="status" className="compass-muted">This browser could not save checklist changes locally.</p>}
      <p className="compass-footnote">“Need confirmation” items are conditional under published rules. A scheme may also have unrecorded document requirements; check its official source. Readiness indicates document preparation only, never eligibility.</p>
    </div></section>

    <section className="compass-section shell"><Blindspots schemes={schemes} profile={profile} onAnswer={applyBaselineAnswer} compact /></section>

    <section className="compass-section shell" aria-labelledby="life-title"><div className="landing-section-label"><span>03 · DISCOVER THROUGH LIFE EVENTS</span><i /></div>
      <div className="compass-section-head"><div><h2 id="life-title">Start with what’s<br />happening in life.</h2><p>Choose a moment to see relevant categories and real schemes in our catalogue.</p></div></div>
      <div className="life-event-grid">{lifeEvents.map(item => <button key={item.id} className={`life-event${selectedEvent === item.id ? ' selected' : ''}`} onClick={() => setSelectedEvent(item.id)}><span>{item.name}</span><small>{item.note}</small><span className="life-event-count">{loading ? 'Loading catalogue' : error ? 'Unavailable' : `${schemes.filter(scheme => item.mapped.includes(scheme.category)).length} catalogue schemes`} <ArrowRight size={14} /></span></button>)}</div>
      <div className="life-event-results"><header><div><span>EXPLORE THESE AREAS</span><h3>{event.name}</h3></div><button className="landing-inline-link" onClick={() => onExplore(event.mapped[0])}>Browse mapped categories <ArrowRight size={15} /></button></header><div className="life-event-scheme-grid">{loading ? <p className="compass-muted">Loading relevant schemes…</p> : error ? <p className="compass-muted">The scheme catalogue could not be loaded. Retry above to see real scheme matches.</p> : eventSchemes.map(scheme => { const match = matchesById.get(scheme.id); return <article key={scheme.id}><small>{scheme.category}</small><strong>{scheme.title}</strong><span className={`status ${match?.status ?? 'insufficient'}`}>{match?.status ?? 'insufficient'} on current answers</span></article>})}</div><p className="compass-footnote">A life event is a discovery lens, not an eligibility answer. Statuses reflect only information currently provided and published rules.</p></div>
    </section>
    <section className="compass-final"><div className="shell"><h2>Ready to see your options?</h2><p>Answer what you can. Skip what you don’t know.</p><button className="button primary" onClick={onEligibility}>Check my eligibility <ArrowRight size={18} /></button><button className="button outline compass-passport" onClick={onPassport}>Open Welfare Passport <ArrowRight size={16} /></button></div></section>
  </div>
}
