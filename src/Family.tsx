import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ClipboardList, Plus, Trash2 } from 'lucide-react'
import { documentStatus, matchSchemes, validateProfile, type Field, type Profile, type Scheme } from '../shared/matching.mjs'
import { baseQuestions, details, type Question } from './questions'

type Member = { id: string; profile: Profile; sharedState: boolean; sharedIncome: boolean }
type SavedHousehold = { state?: string; income?: string; members?: Member[] }
const storageKey = 'haqcheck.family.v1'
const checklistKey = 'haqcheck.family.readiness.v1'
const statusNames = { eligible: 'Matches published criteria', potential: 'Potentially eligible', insufficient: 'Needs more information', ineligible: 'Ineligible on these answers' }
const allQuestions: Question[] = [...baseQuestions, ...details]
const primaryFields: Field[] = ['ageYears', 'occupation', 'education', 'gender', 'student']

function blankMember(index: number): Member { return { id: `member-${Date.now()}-${index}`, profile: {}, sharedState: true, sharedIncome: true } }
function readHousehold(): SavedHousehold {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (!raw || typeof raw !== 'object') return { members: [blankMember(1)] }
    const value = raw as SavedHousehold
    const members = Array.isArray(value.members) ? value.members.flatMap((member, i) => {
      if (!member || typeof member.id !== 'string' || !member.profile || typeof member.profile !== 'object') return []
      const profile = validateProfile(member.profile)
      return profile ? [{ id: member.id, profile, sharedState: member.sharedState !== false, sharedIncome: member.sharedIncome !== false }] : []
    }).slice(0, 8) : []
    const state = typeof value.state === 'string' && validateProfile({ state: value.state }) ? value.state : undefined
    const income = typeof value.income === 'string' && validateProfile({ income: value.income }) ? value.income : undefined
    return { state, income, members: members.length ? members : [blankMember(1)] }
  } catch { return { members: [blankMember(1)] } }
}
function documentKey(name: string) { return name.toLocaleLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() }
function readFamilyChecklist(): string[] {
  try { const value: unknown = JSON.parse(localStorage.getItem(checklistKey) ?? '[]'); return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [] }
  catch { return [] }
}

function MemberField({ question, value, change, disabled = false }: { question: Question; value: string; change: (value: string) => void; disabled?: boolean }) {
  return <label className="family-field"><span>{question.label}</span>{question.options
    ? <select value={value} disabled={disabled} onChange={event => change(event.target.value)}><option value="">Not provided</option>{question.options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}<option value="unknown">Not sure</option></select>
    : <input type="number" min={0} max={120} value={value} disabled={disabled} placeholder="Unknown" onChange={event => change(event.target.value)} />}</label>
}

export function Family({ schemes, onEligibility }: { schemes: Scheme[]; onEligibility: () => void }) {
  const [saved, setSaved] = useState<SavedHousehold>(readHousehold)
  const [readinessChecked, setReadinessChecked] = useState<string[]>(readFamilyChecklist)
  const [storageError, setStorageError] = useState(false)
  const questionMap = new Map(allQuestions.map(question => [question.field, question]))
  const members = saved.members ?? []
  const effective = members.map(member => {
    const profile: Profile = { ...member.profile }
    if (member.sharedState) { delete profile.state; if (saved.state) profile.state = saved.state }
    if (member.sharedIncome) { delete profile.income; if (saved.income) profile.income = saved.income }
    return { member, profile }
  })
  const evaluated = useMemo(() => effective.map(item => ({ ...item, matches: matchSchemes(schemes, item.profile) })), [schemes, saved])
  const householdOpportunities = new Map<string, { scheme: Scheme; members: string[]; state: string }>()
  evaluated.forEach((item, index) => item.matches.forEach(match => {
    if (match.status === 'ineligible') return
    const scheme = schemes.find(candidate => candidate.id === match.id)
    if (!scheme) return
    const row = householdOpportunities.get(match.id) ?? { scheme, members: [], state: match.status }
    row.members.push(`Member ${index + 1}`)
    if (row.state !== 'eligible' && match.status === 'eligible') row.state = match.status
    householdOpportunities.set(match.id, row)
  }))
  const opportunities = [...householdOpportunities.values()]
  const incompleteDocumentSchemes = new Set(evaluated.flatMap(item => item.matches.filter(match => match.status !== 'ineligible').flatMap(match => {
    const scheme = schemes.find(candidate => candidate.id === match.id)
    return scheme && !scheme.documentsComplete ? [scheme.id] : []
  })))
  const documentGroups = new Map<string, { name: string; members: Map<string, { label: string; required: boolean; conditional: boolean; schemes: Set<string> }> }>()
  for (const item of evaluated) for (const match of item.matches) {
    if (match.status === 'ineligible') continue
    const scheme = schemes.find(candidate => candidate.id === match.id)
    if (!scheme) continue
    for (const document of scheme.documents) {
      const state = documentStatus(document, item.profile)
      if (state !== 'required' && state !== 'confirm') continue
      const key = documentKey(document.name)
      const row = documentGroups.get(key) ?? { name: document.name, members: new Map<string, { label: string; required: boolean; conditional: boolean; schemes: Set<string> }>() }
      const memberRequirement = row.members.get(item.member.id) ?? { label: `Member ${evaluated.indexOf(item) + 1}`, required: false, conditional: false, schemes: new Set<string>() }
      memberRequirement.required ||= state === 'required'
      memberRequirement.conditional ||= state === 'confirm'
      memberRequirement.schemes.add(scheme.id)
      row.members.set(item.member.id, memberRequirement)
      documentGroups.set(key, row)
    }
  }
  const docs = [...documentGroups.entries()].map(([key, item]) => ({ key, ...item })).sort((a, b) => {
    const countA = [...a.members.values()].filter(member => member.required).length
    const countB = [...b.members.values()].filter(member => member.required).length
    return countB - countA || a.name.localeCompare(b.name)
  })
  const requirementCount = docs.reduce((sum, item) => sum + [...item.members.values()].filter(member => member.required).length, 0)
  const checkedCount = docs.reduce((sum, item) => sum + [...item.members.entries()].filter(([id, member]) => member.required && readinessChecked.includes(`${id}:${item.key}`)).length, 0)
  const nextActions = docs.filter(item => [...item.members.values()].some(member => member.required) && ![...item.members.entries()].every(([id, member]) => !member.required || readinessChecked.includes(`${id}:${item.key}`))).slice(0, 3)

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); setStorageError(false) }
    catch { setStorageError(true) }
  }, [saved])
  useEffect(() => { try { localStorage.setItem(checklistKey, JSON.stringify(readinessChecked)) } catch { setStorageError(true) } }, [readinessChecked])

  function setShared(field: 'state' | 'income', value: string) { setSaved(previous => ({ ...previous, [field]: value })) }
  function setMemberProfile(id: string, field: Field, value: string) {
    setSaved(previous => ({ ...previous, members: previous.members?.map(member => member.id !== id ? member : {
      ...member, profile: { ...member.profile, [field]: value === '' ? undefined : field === 'ageYears' ? Number(value) : value },
    }) }))
  }
  function setOverride(id: string, field: 'state' | 'income', enabled: boolean) {
    setSaved(previous => ({ ...previous, members: previous.members?.map(member => member.id !== id ? member : { ...member, [field === 'state' ? 'sharedState' : 'sharedIncome']: !enabled }) }))
  }
  function remove(id: string) {
    setSaved(previous => ({ ...previous, members: (previous.members ?? []).filter(member => member.id !== id) }))
    setReadinessChecked(previous => previous.filter(key => !key.startsWith(`${id}:`)))
  }
  function clearHousehold() { setSaved({ members: [blankMember(1)] }); setReadinessChecked([]) }
  function sharedLabel(field: 'state' | 'income', value?: string) {
    return questionMap.get(field)?.options?.find(([id]) => id === value)?.[1] ?? value ?? 'Not provided'
  }

  return <section className="shell workspace family-page">
    <p className="landing-eyebrow"><span /> Household welfare planning</p>
    <header className="family-heading"><div><h1 tabIndex={-1}>HaqCheck Family.</h1><p>Plan support across your household, one person at a time. Profiles stay on this device and use anonymous member labels.</p><button className="family-clear" onClick={clearHousehold}>Clear local household</button></div><button className="button primary" onClick={() => setSaved(previous => ({ ...previous, members: [...(previous.members ?? []), blankMember((previous.members?.length ?? 0) + 1)].slice(0, 8) }))} disabled={members.length >= 8}><Plus size={17} /> Add family member</button></header>
    <div className="family-privacy"><strong>No names or identity numbers.</strong><span>Household answers are saved only in this browser’s local storage. Remove members or clear this device’s browser data to delete them.</span></div>
    <section className="family-shared" aria-labelledby="shared-title"><div><span>HOUSEHOLD DEFAULTS</span><h2 id="shared-title">Shared starting details</h2><p>Each member can override either answer below.</p></div><MemberField question={questionMap.get('state')!} value={saved.state ?? ''} change={value => setShared('state', value)} /><MemberField question={questionMap.get('income')!} value={saved.income ?? ''} change={value => setShared('income', value)} /></section>
    {storageError && <p className="error-box" role="alert">This browser could not save household profiles locally.</p>}
    <div className="family-members">{evaluated.map(({ member, profile, matches }, index) => {
      const positive = matches.filter(match => match.status !== 'ineligible')
      return <article className="family-member" key={member.id}><header><div><span>HOUSEHOLD MEMBER {index + 1}</span><h2>Member {index + 1}</h2></div><button className="family-remove" aria-label={`Remove Member ${index + 1}`} onClick={() => remove(member.id)} disabled={members.length <= 1}><Trash2 size={16} /> Remove</button></header>
        <div className="family-member-fields">
          <label className="family-field family-shared-toggle"><span>Home state</span><div><input type="checkbox" checked={!member.sharedState} onChange={event => setOverride(member.id, 'state', event.target.checked)} /> Use individual answer</div></label>
          {member.sharedState ? <p className="family-inherited">{sharedLabel('state', saved.state)}</p> : <MemberField question={questionMap.get('state')!} value={String(profile.state ?? '')} change={value => setMemberProfile(member.id, 'state', value)} />}
          <label className="family-field family-shared-toggle"><span>Household income</span><div><input type="checkbox" checked={!member.sharedIncome} onChange={event => setOverride(member.id, 'income', event.target.checked)} /> Use individual answer</div></label>
          {member.sharedIncome ? <p className="family-inherited">{sharedLabel('income', saved.income)}</p> : <MemberField question={questionMap.get('income')!} value={String(profile.income ?? '')} change={value => setMemberProfile(member.id, 'income', value)} />}
          {primaryFields.map(field => <MemberField key={field} question={questionMap.get(field)!} value={String(member.profile[field] ?? '')} change={value => setMemberProfile(member.id, field, value)} />)}
        </div>
        <details className="family-more"><summary>Other eligibility details</summary><div className="family-more-grid">{details.filter(question => !primaryFields.includes(question.field)).map(question => <MemberField key={question.field} question={question} value={String(member.profile[question.field] ?? '')} change={value => setMemberProfile(member.id, question.field, value)} />)}</div></details>
        <div className="family-match-summary"><strong>{positive.length} possible scheme {positive.length === 1 ? 'match' : 'matches'}</strong><span>Unknown answers remain uncertain; this is not an eligibility decision.</span></div>
        <ul className="family-scheme-list">{positive.slice(0, 4).map(match => { const scheme = schemes.find(item => item.id === match.id); return scheme && <li key={scheme.id}><span>{scheme.title}</span><small className={`status ${match.status}`}>{statusNames[match.status]}</small></li>})}{positive.length === 0 && <li>Answer a few details to surface relevant schemes.</li>}</ul>
      </article>
    })}</div>
    <section className="family-opportunities"><div className="landing-section-label"><span>HOUSEHOLD-WIDE OPPORTUNITIES</span><i /></div><h2>One scheme, counted once.</h2><p>{opportunities.length} unique schemes across this household. We group by scheme ID and show which anonymous household members may match. Awards are not added together; check the official rules before combining benefits.</p>
      <ul className="family-scheme-list">{opportunities.slice(0, 12).map(({ scheme, members: relevantMembers, state }) => <li key={scheme.id}><span><strong>{scheme.title}</strong><small>{relevantMembers.join(' · ')}</small></span><small className={`status ${state}`}>{statusNames[state as keyof typeof statusNames]}</small></li>)}{opportunities.length === 0 && <li>Complete member details to review household opportunities.</li>}</ul>
    </section>
    <section className="family-documents"><div className="family-heading"><div><div className="landing-section-label"><span>COMBINED DOCUMENT READINESS</span><i /></div><h2>{checkedCount} of {requirementCount} unique member document requirements marked ready</h2><p>{docs.length} distinct document types across the household. Repeated requirements identify shared preparation; confirm whether each applicant needs their own copy. {incompleteDocumentSchemes.size > 0 && `${incompleteDocumentSchemes.size} matched schemes have incomplete document guidance; this count covers known items only.`}</p></div><button className="button outline" onClick={onEligibility}>Open eligibility check <ArrowRight size={16} /></button></div>
      <div className="family-action-plan"><h3>Highest-impact preparation</h3><ol>{nextActions.map(item => { const required = [...item.members.entries()].filter(([, member]) => member.required); return <li key={item.key}><span>{item.name}</span><small>Needed by {required.length} family member{required.length === 1 ? '' : 's'} across {new Set(required.flatMap(([, member]) => [...member.schemes])).size} scheme{new Set(required.flatMap(([, member]) => [...member.schemes])).size === 1 ? '' : 's'}</small></li>})}{nextActions.length === 0 && <li>Answer member questions to identify document actions.</li>}</ol><p>Confirm every requirement on its scheme’s official source; incomplete document records are not treated as complete applications.</p></div>
      <div className="family-doc-list">{docs.slice(0, 30).map(item => { const requiredMembers = [...item.members.entries()].filter(([, member]) => member.required); const conditionalMembers = [...item.members.values()].filter(member => member.conditional).length; return <div className="family-doc-row" key={item.key}><div><strong>{item.name}</strong><small>{requiredMembers.length} required · {conditionalMembers} need confirmation{requiredMembers.length > 1 ? ' · repeated document type; check if copies are individual' : ' · individual preparation'}</small></div><div className="family-doc-checks">{requiredMembers.map(([id, member]) => <label key={id}><input type="checkbox" checked={readinessChecked.includes(`${id}:${item.key}`)} onChange={() => { const key = `${id}:${item.key}`; setReadinessChecked(previous => previous.includes(key) ? previous.filter(value => value !== key) : [...previous, key]) }} /> {member.label}</label>)}</div><span>{new Set([...item.members.values()].flatMap(member => [...member.schemes])).size} schemes</span></div>})}{docs.length === 0 && <p>Add household members and answer their profiles to aggregate document requirements.</p>}</div>
    </section>
  </section>
}
