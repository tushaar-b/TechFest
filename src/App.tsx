import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, CircleHelp, ClipboardCheck, FileText, GraduationCap, Landmark, LockKeyhole, Wallet } from 'lucide-react'
import { documentReadiness, documentStatus, matchSchemes, recommendSchemes, validateProfile, type Field, type Match, type MatchState, type Profile, type Scheme } from '../shared/matching.mjs'
import { categories } from '../shared/catalog.mjs'
import { regionNames } from '../shared/geography.mjs'
import { demoMode, getCatalog, getMatches, officialUrl } from './api'
import { baseQuestions, followUpQuestions, type Question } from './questions'
import { Explorer, schemeLocation } from './Explorer'
import { Landing } from './Landing'
import { Compass } from './Compass'
import { Family } from './Family'
import { Blindspots } from './Blindspots'
import { Passport } from './Passport'

type Screen = 'home' | 'explore' | 'compass' | 'family' | 'passport' | 'questionnaire' | 'results' | 'detail'
const stepNames = ['Your details', 'Relevant questions']
const statusLabels = { eligible: 'Eligible on published criteria', potential: 'Potentially eligible', insufficient: 'Insufficient information', ineligible: 'Ineligible on these answers' }
const documentLabels = { required: 'Required', optional: 'Confirm if needed', confirm: 'Depends on your circumstances', 'not-applicable': 'Doesn’t apply to these answers' }
const outcomes = { pass: 'Matches your answer', unknown: 'Check this', fail: 'Doesn’t match your answer' }
const storageKey = 'haqcheck.checklist.v1'
const dateLabel = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'UTC' })

function OfficialLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  const href = officialUrl(to)
  return href ? <a className={className} href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={16} aria-hidden="true" /></a> : null
}

function SchemeIcon({ type }: { type: Scheme['type'] }) {
  const Icon = type === 'Scholarship' ? GraduationCap : type === 'Monthly support' ? Wallet : Landmark
  return <span className="scheme-icon" data-type={type}><Icon size={20} aria-hidden="true" /></span>
}

function SchemeRow({ scheme, match, open }: { scheme: Scheme; match?: Match; open: () => void }) {
  const reason = match?.reasons.find(item => item.outcome === 'fail') ?? match?.reasons.find(item => item.outcome === 'unknown') ?? match?.reasons[0]
  return (
    <li className="scheme-row">
      <SchemeIcon type={scheme.type} />
      <div className="scheme-row-text">
        <p className="scheme-meta">{schemeLocation(scheme)} <span aria-hidden="true">/</span> {scheme.type}</p>
        <h3><button className="row-title" onClick={open}>{scheme.title}</button></h3>
        <p className="scheme-benefit">{scheme.benefit}</p>
        {match && <span className={`status ${match.status}`}>{statusLabels[match.status]}</span>}
        {reason && <p className="row-reason">{reason.text}</p>}
        {match && <div className="row-sources">
          <OfficialLink to={scheme.source} className="source-link">Official source</OfficialLink>
          <OfficialLink to={scheme.official} className="source-link">Application portal</OfficialLink>
          <span>Reviewed <time dateTime={scheme.checkedOn}>{dateLabel(scheme.checkedOn)}</time></span>
        </div>}
      </div>
      <span className="row-arrow" aria-hidden="true"><ArrowRight size={19} /></span>
    </li>
  )
}

function QuestionField({ question, value, change }: { question: Question; value: string; change: (value: string) => void }) {
  const { field, label, hint, options } = question
  return (
    <div className="question">
      <label htmlFor={field}>{label}</label>
      {hint && <p id={`${field}-hint`}>{hint}</p>}
      <div className="select-wrap">
        {options ? <><select id={field} value={value} aria-describedby={hint ? `${field}-hint` : undefined} onChange={event => change(event.target.value)}>
          <option value="">Choose an answer</option>
          {options.map(([id, text]) => <option value={id} key={id}>{text}</option>)}
          <option value="unknown">Prefer to skip / not sure</option>
        </select>
        <ChevronDown size={17} aria-hidden="true" /></> : <input type="number" inputMode="numeric" min={0} max={120} step={1} id={field} value={value} aria-describedby={hint ? `${field}-hint` : undefined} onChange={event => change(event.target.value)} />}
      </div>
    </div>
  )
}

function readChecklist(id: string): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(`${storageKey}.${id}`) ?? '[]')
    return Array.isArray(stored) ? stored.filter((value): value is string => typeof value === 'string') : []
  } catch {
    return []
  }
}

function SchemeDetail({ scheme, match, profile, back }: { scheme: Scheme; match?: Match; profile: Profile; back: () => void }) {
  const [checked, setChecked] = useState(() => readChecklist(scheme.id))
  const [storageAvailable, setStorageAvailable] = useState(true)
  const readiness = documentReadiness(scheme, checked, profile)
  const closed = scheme.closesOn && Date.now() >= Date.parse(`${scheme.closesOn}T23:59:59.999+05:30`)
  function toggle(id: string) {
    const next = checked.includes(id) ? checked.filter(value => value !== id) : [...checked, id]
    setChecked(next)
    try {
      localStorage.setItem(`${storageKey}.${scheme.id}`, JSON.stringify(next))
    } catch {
      setStorageAvailable(false)
    }
  }
  return (
    <section className="shell workspace">
      <button className="back-link" onClick={back}><ArrowLeft size={17} aria-hidden="true" /> Back to schemes</button>
      <header className="detail-head">
        <SchemeIcon type={scheme.type} />
        <p className="scheme-meta">{schemeLocation(scheme)} <span aria-hidden="true">/</span> {scheme.type}</p>
        <h1 tabIndex={-1}>{scheme.title}</h1>
        <p className="detail-benefit">{scheme.benefit}</p>
        <p>{scheme.description}</p>
        {scheme.officialName && scheme.officialName !== scheme.title && <p className="official-name">{scheme.officialName}</p>}
        {match && <p><span className={`status ${match.status}`}>{statusLabels[match.status]}</span></p>}
      </header>
      <div className="detail-grid">
        <div>
          <section className="detail-section">
            <h2>Who it supports</h2>
            <p>{scheme.beneficiaries.join(' · ')}</p>
            <dl className="requirement-list">
              <div><dt>Government</dt><dd>{scheme.scope}</dd></div>
              <div><dt>Coverage</dt><dd>{scheme.states.includes('all') ? 'Across India' : scheme.states.map(state => regionNames[state] ?? state).join(', ')}</dd></div>
              {Object.entries(scheme.requirements).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value ?? 'No verified specific requirement recorded'}</dd></div>)}
            </dl>
          </section>
          <section className="detail-section">
            <h2>What the scheme asks for</h2>
            <ul className="criteria">
              {(match?.reasons ?? scheme.rules.map(rule => ({ text: rule.explanation, source: rule.source }))).map((reason, index) => (
                <li key={index}>
                  <p>{reason.text}</p>
                  {'outcome' in reason && <span className={`reason ${(reason as Match['reasons'][number]).outcome}`}>{outcomes[(reason as Match['reasons'][number]).outcome]}</span>}
                  <OfficialLink to={reason.source} className="source-link">Source</OfficialLink>
                </li>
              ))}
            </ul>
          </section>
          <section className="detail-section">
            <h2>Document checklist</h2>
            <p>{scheme.documentsNote || 'Keep documents with you. Use the official channel to provide any evidence.'}</p>
            {scheme.documents.map(document => {
              const state = documentStatus(document, profile)
              if (state === 'not-applicable') return null
              return (
              <label className="document" key={document.id}>
                <input type="checkbox" checked={checked.includes(document.id)} onChange={() => toggle(document.id)} />
                <span><strong>{document.name}</strong><small>{documentLabels[state]}{document.note ? ` · ${document.note}` : ''}</small></span>
              </label>
              )
            })}
            {!storageAvailable && <p role="status">This browser could not save your checklist for your next visit.</p>}
          </section>
        </div>
        <aside className="detail-aside" aria-label="Application readiness and next steps">
          <section className="aside-panel">
            <ClipboardCheck size={22} aria-hidden="true" />
            <h2>Application readiness</h2>
            <p className="readiness" role="status">{readiness.percent === null ? 'Unavailable' : `${readiness.completed} of ${readiness.total} ready`}</p>
            {readiness.percent !== null && <progress max={100} value={readiness.percent} aria-label="Required documents ready" />}
            <p>{readiness.percent === null ? 'Some document requirements still need confirmation.' : 'This measures your required document checklist. The scheme authority decides eligibility.'}</p>
          </section>
          <section className="aside-panel next-panel">
            <h2>Your next step</h2>
            <p>{scheme.next}</p>
            <p className="window">{scheme.window}{scheme.closesOn && <> · {closed ? 'Closed on ' : ''}<time dateTime={scheme.closesOn}>{dateLabel(scheme.closesOn)}</time></>}</p>
            <OfficialLink className="button primary" to={scheme.official}>Open official portal</OfficialLink>
            {scheme.sources.map(source => <div key={source.url}><OfficialLink className="source-link" to={source.url}>{source.label}</OfficialLink></div>)}
            {scheme.completeness.gaps.length > 0 && <details className="source-gaps"><summary>What still needs confirmation</summary><ul>{scheme.completeness.gaps.map(gap => <li key={gap}>{gap}</li>)}</ul></details>}
            <small>Sources reviewed <time dateTime={scheme.checkedOn}>{dateLabel(scheme.checkedOn)}</time></small>
          </section>
        </aside>
      </div>
    </section>
  )
}

function readRoute(): { screen: Screen; id?: string } {
  if (window.location.hash === '#/explore') return { screen: 'explore' }
  if (window.location.hash === '#/compass') return { screen: 'compass' }
  if (window.location.hash === '#/family') return { screen: 'family' }
  if (window.location.hash === '#/passport') return { screen: 'passport' }
  const id = window.location.hash.match(/^#\/schemes\/([a-z0-9-]+)$/)?.[1]
  return id ? { screen: 'detail', id } : { screen: 'home' }
}

export function App() {
  const [route, setRoute] = useState(readRoute)
  const [passportReturnTo, setPassportReturnTo] = useState<Screen>('results')
  const [returnTo, setReturnTo] = useState<Screen>('explore')
  const [profile, setProfile] = useState<Profile>({})
  const [step, setStep] = useState(0)
  const [categoryPreference, setCategoryPreference] = useState('')
  const [moreQuestions, setMoreQuestions] = useState(false)
  const [schemes, setSchemes] = useState<Scheme[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [catalogError, setCatalogError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [explorerFilters, setExplorerFilters] = useState({ query: '', category: '', state: '', scope: '' })
  const main = useRef<HTMLElement>(null)
  const requestVersion = useRef(0)
  const { screen } = route
  const selected = schemes.find(scheme => scheme.id === route.id)
  const recommend = screen === 'results' ? recommendSchemes(matches, schemes, categoryPreference) : []

  function navigate(screen: Screen, id?: string) {
    const hash = screen === 'explore' ? '#/explore' : screen === 'compass' ? '#/compass' : screen === 'family' ? '#/family' : screen === 'passport' ? '#/passport' : screen === 'detail' ? `#/schemes/${id}` : ''
    if (location.hash !== hash) history.pushState(null, '', location.pathname + location.search + hash)
    setRoute({ screen, id })
  }

  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  useEffect(() => {
    if (screen === 'home') return
    main.current?.querySelector<HTMLElement>('h1')?.focus()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen, step, selected?.id])

  async function loadCatalog() {
    setLoading(true)
    setCatalogError('')
    try {
      setSchemes((await getCatalog()).schemes)
    } catch (cause) {
      setCatalogError(cause instanceof Error ? cause.message : 'Could not load schemes. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadCatalog() }, [])

  function update(field: Field, answer: string) {
    setProfile(previous => ({ ...previous, [field]: answer || 'unknown' }))
  }

  async function advance(event: FormEvent) {
    event.preventDefault()
    if (step === 0) {
      setMoreQuestions(false)
      setStep(1)
      return
    }
    const valid = validateProfile(profile)
    if (!valid) {
      setStep(0)
      setError('Check that your age is a whole number from 0 to 120, or leave it blank.')
      return
    }
    setSubmitting(true)
    setError('')
    const request = ++requestVersion.current
    try {
      let [fresh, results] = await Promise.all([getCatalog(), getMatches(valid)])
      if (fresh.revision !== results.revision) [fresh, results] = await Promise.all([getCatalog(), getMatches(valid)])
      if (fresh.revision !== results.revision) throw new Error('The catalog is being updated. Try again shortly.')
      if (requestVersion.current !== request) return
      setProfile(valid)
      setSchemes(fresh.schemes)
      setMatches(results.matches)
      navigate('results')
    } catch (cause) {
      if (requestVersion.current !== request) return
      setError(cause instanceof Error ? cause.message : 'Could not check your options. Please try again.')
    } finally {
      if (requestVersion.current === request) setSubmitting(false)
    }
  }

  function resetPendingMatch() {
    requestVersion.current += 1
    setSubmitting(false)
  }

  function start() {
    resetPendingMatch()
    setProfile({})
    setStep(0)
    setCategoryPreference('')
    setError('')
    navigate('questionnaire')
  }

  function showScheme(scheme: Scheme) {
    setReturnTo(screen === 'results' ? 'results' : screen === 'home' ? 'home' : 'explore')
    navigate('detail', scheme.id)
  }

  function goHome() {
    resetPendingMatch()
    navigate('home')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function browse() {
    resetPendingMatch()
    navigate('explore')
  }

  function openCompass() {
    resetPendingMatch()
    navigate('compass')
  }

  function openFamily() { resetPendingMatch(); navigate('family') }
  function openPassport() { setPassportReturnTo(screen === 'compass' ? 'compass' : 'results'); resetPendingMatch(); navigate('passport') }

  function answerBlindspot(field: Field, answer: string) {
    const next = validateProfile({ ...profile, [field]: answer })
    if (!next) return
    setProfile(next)
    setMatches(matchSchemes(schemes, next))
    setError('')
  }

  const followUps = screen === 'questionnaire' && step === 1 ? followUpQuestions(schemes, profile, categoryPreference) : []
  const currentQuestions = step === 0 ? baseQuestions : moreQuestions ? followUps : followUps.slice(0, 6)

  function resultRows(group: Match[]) {
    return <ul className="scheme-list">{group.map(match => {
      const scheme = schemes.find(candidate => candidate.id === match.id)
      return scheme && <SchemeRow key={match.id} scheme={scheme} match={match} open={() => showScheme(scheme)} />
    })}</ul>
  }

  return (
    <>
      <a href="#main" className="skip-link" onClick={event => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <header className={`site-header${screen === 'home' ? ' landing-header' : ''}`}>
        <div className="shell site-nav">
          <button className="wordmark" onClick={goHome} aria-label="HaqCheck home"><span className="mark"><Check size={19} strokeWidth={3} aria-hidden="true" /></span> HaqCheck</button>
          <nav aria-label="Main navigation">
            {screen === 'home' && <a href="#how-it-works" className="nav-how">How it works</a>}
            <button className="nav-compass" onClick={openCompass}>HaqCheck Compass</button>
            <button className="nav-family" onClick={openFamily}>Family</button>
            <a href="#/explore" className="nav-browse" aria-current={screen === 'explore' ? 'page' : undefined} onClick={event => { event.preventDefault(); browse() }}>Explore schemes</a>
            <button className="button outline nav-start" onClick={start}>Check my eligibility <ArrowUpRight size={16} aria-hidden="true" /></button>
          </nav>
        </div>
      </header>
      {demoMode && <div className="mode-notice">Local preview <span>·</span> Uses the sourced catalog without AWS</div>}
      <main id="main" ref={main} tabIndex={-1}>
        {screen === 'home' && <>
          <Landing schemes={schemes} loading={loading} error={catalogError} retry={() => void loadCatalog()} onStart={start} onExplore={browse} onCompass={openCompass} onFamily={openFamily} onCategory={category => { setExplorerFilters({ query: '', state: '', scope: '', category }); browse() }} />
        </>}
        {screen === 'explore' && <Explorer schemes={schemes} loading={loading} error={catalogError} retry={() => void loadCatalog()} open={showScheme} filters={explorerFilters} changeFilters={setExplorerFilters} />}
        {screen === 'compass' && <Compass schemes={schemes} profile={profile} loading={loading} error={catalogError} retry={() => void loadCatalog()} onAnswer={answerBlindspot} onEligibility={start} onPassport={openPassport} onExplore={category => { setExplorerFilters({ query: '', state: '', scope: '', category }); browse() }} />}
        {screen === 'family' && <Family schemes={schemes} onEligibility={start} />}
        {screen === 'passport' && <Passport schemes={schemes} profile={profile} back={() => navigate(passportReturnTo)} />}
        {screen === 'questionnaire' && (
          <section className="shell workspace question-layout">
            <aside className="steps-panel" aria-label="Questionnaire progress">
              <p className="step-count">Step {step + 1} of {stepNames.length}</p>
              <ol>{stepNames.map((name, index) => <li key={name} aria-current={index === step ? 'step' : undefined}><span>{index < step ? <Check size={15} aria-hidden="true" /> : index + 1}</span>{name}</li>)}</ol>
              <p><LockKeyhole size={17} aria-hidden="true" /> We use your answers to check the rules and don’t save them.</p>
            </aside>
            <div className="question-body">
              <h1 tabIndex={-1}>{step === 0 ? 'Tell us a little about yourself.' : 'Check a few relevant details.'}</h1>
              <p>{step === 0 ? 'Every answer is optional. Choose what you want to explore first.' : 'These questions depend on your answers and the schemes we found. You can skip any of them.'}</p>
              <form onSubmit={advance}>
                {step === 0 && <label className="question category-question">
                  <span>What kind of support are you looking for?</span>
                  <div className="select-wrap"><select value={categoryPreference} onChange={event => setCategoryPreference(event.target.value)}>
                    <option value="">Show all categories</option>
                    {categories.map(category => <option value={category} key={category}>{category}</option>)}
                  </select><ChevronDown size={17} aria-hidden="true" /></div>
                </label>}
                {currentQuestions.map(question => <QuestionField key={question.field} question={question} value={String(profile[question.field] ?? '')} change={value => update(question.field, value)} />)}
                {step === 1 && followUps.length > 6 && !moreQuestions && <button type="button" className="back-link more-questions" onClick={() => setMoreQuestions(true)}>Show more optional questions <ChevronDown size={16} aria-hidden="true" /></button>}
                {error && <p className="error-box" role="alert">{error}</p>}
                <div className="form-actions">
                  <button className="back-link" type="button" disabled={submitting} onClick={() => step ? setStep(0) : goHome()}><ArrowLeft size={17} aria-hidden="true" /> Back</button>
                  <button className="button primary" type="submit" disabled={submitting}>{submitting ? 'Checking…' : step === 1 ? 'Show my options' : 'Continue'} <ArrowRight size={18} aria-hidden="true" /></button>
                </div>
              </form>
            </div>
          </section>
        )}
        {screen === 'results' && (
          <section className="shell workspace results">
            <button className="back-link" onClick={() => navigate('questionnaire')}><ArrowLeft size={17} aria-hidden="true" /> Edit my answers</button>
            <header><h1 tabIndex={-1}>Your scheme results.</h1><p>See what fits the published criteria and where more information is needed. The scheme authority makes the final decision.</p></header>
            {recommend.length > 0 && <section className="result-group recommended"><h2>Recommended to review first</h2>{resultRows(recommend)}</section>}
            <div className="results-tools"><button className="button outline" onClick={openPassport}>Create Welfare Passport <ArrowUpRight size={16} /></button></div>
            <Blindspots schemes={schemes} profile={profile} onAnswer={answerBlindspot} />
            {(['eligible', 'potential', 'insufficient', 'ineligible'] as MatchState[]).map(status => {
              const group = matches.filter(match => match.status === status)
              if (group.length === 0) return null
              if (status === 'ineligible' || status === 'insufficient') return <details className="result-group result-fold" key={status} open={status === 'insufficient' && recommend.length === 0}>
                <summary>{statusLabels[status]} <span>{group.length}</span></summary>{resultRows(group)}
              </details>
              return <section className="result-group" key={status}><h2>{statusLabels[status]} <span>{group.length}</span></h2>{resultRows(group)}</section>
            })}
            {matches.length === 0 && <p className="empty">There are no schemes to review yet.</p>}
          </section>
        )}
        {screen === 'detail' && (selected ? <SchemeDetail key={selected.id} scheme={selected} match={returnTo === 'results' ? matches.find(item => item.id === selected.id) : undefined} profile={profile} back={() => navigate(returnTo)} /> :
          <section className="shell workspace"><h1 tabIndex={-1}>{loading ? 'Loading scheme…' : 'Scheme unavailable'}</h1>{catalogError && <p role="alert">{catalogError}</p>}<button className="back-link" onClick={browse}>Explore other schemes</button></section>)}
      </main>
      {screen === 'home' ? <footer className="site-footer landing-footer">
        <div className="shell landing-footer-grid">
          <div className="landing-footer-brand"><span className="wordmark-static"><span className="mark"><Check size={18} strokeWidth={3} aria-hidden="true" /></span> HaqCheck</span><p>Your rights. Your benefits. Your language.</p></div>
          <nav aria-label="Footer navigation"><a href="#/explore" onClick={event => { event.preventDefault(); browse() }}>Explore schemes</a><button onClick={openCompass}>HaqCheck Compass</button><button onClick={openFamily}>HaqCheck Family</button><button onClick={start}>Check eligibility</button></nav>
          <div className="landing-footer-meta"><p><span>Built on AWS</span><span>IIT Bombay Techfest 2026–27</span></p><small>HaqCheck is an independent platform, not an official government service. Eligibility results are advisory. Always confirm details with the relevant scheme authority.</small></div>
        </div>
      </footer> : <footer className="site-footer"><div className="shell"><p><CircleHelp size={16} aria-hidden="true" /> HaqCheck is an independent student project. Apply on official portals.</p><p><FileText size={16} aria-hidden="true" />{screen === 'family' ? ' Anonymous household profiles and family checklist stay only in this browser. Clear them on the Family page.' : ' Your questionnaire answers aren’t saved. Checklist choices stay on this device.'}</p></div></footer>}
    </>
  )
}
