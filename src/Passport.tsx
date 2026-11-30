import { ArrowLeft, ArrowUpRight, Printer, ShieldCheck } from 'lucide-react'
import { documentReadiness, documentStatus, matchSchemes, type Profile, type Scheme } from '../shared/matching.mjs'
import { officialUrl } from './api'

const states = { eligible: 'Matches published criteria', potential: 'Potentially eligible', insufficient: 'Needs more information', ineligible: 'Ineligible on these answers' }
function checkedFor(id: string): string[] {
  try { const value: unknown = JSON.parse(localStorage.getItem(`haqcheck.checklist.v1.${id}`) ?? '[]'); return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [] }
  catch { return [] }
}

export function Passport({ schemes, profile, back }: { schemes: Scheme[]; profile: Profile; back: () => void }) {
  const results = matchSchemes(schemes, profile).filter(match => match.status !== 'ineligible')
  const byId = new Map(results.map(match => [match.id, match]))
  const priority: Record<keyof typeof states, number> = { eligible: 0, potential: 1, insufficient: 2, ineligible: 3 }
  const resultSchemes = schemes.filter(scheme => byId.has(scheme.id)).sort((a, b) => priority[byId.get(a.id)!.status] - priority[byId.get(b.id)!.status] || a.title.localeCompare(b.title))
  const generated = new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })
  return <section className="shell workspace passport-page">
    <div className="passport-controls"><button className="back-link" onClick={back}><ArrowLeft size={17} /> Back</button><button className="button primary" onClick={() => window.print()}><Printer size={17} /> Print or save PDF</button></div>
    <article className="passport-document">
      <header className="passport-masthead"><div><span className="passport-brand-mark">✓</span><span className="passport-brand">HaqCheck</span></div><small>WELFARE ACTION PASSPORT</small></header>
      <section className="passport-title"><p>PERSONALISED PLANNING REPORT · {generated}</p><h1 tabIndex={-1}>Your welfare<br /><em>action plan.</em></h1><p>This advisory report summarises how your current answers compare with published scheme rules and what to prepare next.</p></section>
      <aside className="passport-disclaimer"><ShieldCheck size={18} /><p><strong>Advisory only. Not an official eligibility certificate.</strong><br />A scheme authority makes the final eligibility decision. Confirm current criteria, documents and application availability on the official portal.</p></aside>
      <section className="passport-summary"><strong>{resultSchemes.length}</strong><span>schemes not ruled out by your current answers</span><small>Potential matches include schemes that still need information. This count does not mean you qualify.</small></section>
      <section className="passport-results"><h2>Options to review</h2><p className="passport-order-note">Ordered by published-rule match state; all potential and information-needed options remain advisory.</p>{resultSchemes.length === 0 && <p>No potential matches were found from the answers in this session. Explore the directory for other programmes.</p>}
        {resultSchemes.map(scheme => {
          const match = byId.get(scheme.id)!
          const readiness = documentReadiness(scheme, checkedFor(scheme.id), profile)
          const docs = scheme.documents.filter(document => documentStatus(document, profile) !== 'not-applicable')
          const url = officialUrl(scheme.official)
          return <article className="passport-scheme" key={scheme.id}><header><div><small>{scheme.category} · {scheme.scope}</small><h3>{scheme.title}</h3></div><span className={`status ${match.status}`}>{states[match.status]}</span></header><p className="passport-benefit">{scheme.benefit}</p>
            <div className="passport-readiness"><strong>Document readiness</strong><span>{readiness.percent === null ? 'Needs confirmation' : `${readiness.completed} of ${readiness.total} required items checked`}</span></div>
            <ul className="passport-reasons">{match.reasons.map((reason, index) => { const source = officialUrl(reason.source); return <li key={index}><span>{reason.outcome === 'pass' ? 'Matches' : reason.outcome === 'fail' ? 'Does not match' : 'Needs confirmation'}</span>{reason.text}{source && <> <a href={source} target="_blank" rel="noreferrer">Rule source</a></>}</li> })}</ul>
            <div className="passport-documents"><strong>Document guidance</strong><span>{docs.length ? docs.map(document => `${document.name} (${documentStatus(document, profile) === 'confirm' ? 'confirm' : document.required ? 'required' : 'optional'})`).join(' · ') : 'No specific items are recorded; confirm requirements with the authority.'}</span>{scheme.documentsNote && <small>{scheme.documentsNote}</small>}</div>
            <div className="passport-next"><strong>Next step</strong><span>{scheme.next}</span>{url && <a href={url} target="_blank" rel="noreferrer">Official application information <ArrowUpRight size={14} /></a>}</div>
            {scheme.completeness.gaps.length > 0 && <p className="passport-gaps">Still to confirm: {scheme.completeness.gaps.join('; ')}</p>}
          </article>
        })}
      </section>
      <footer className="passport-foot"><p>HaqCheck is an independent platform, not an official government service.</p><p>Your profile answers are not included in this report. Checklist state remains in this browser.</p></footer>
    </article>
  </section>
}
