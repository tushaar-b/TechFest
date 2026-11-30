import { useState } from 'react'
import { ArrowRight, CircleHelp } from 'lucide-react'
import { applicabilityRule, matchSchemes, ruleOutcome, type Field, type Profile, type Rule, type Scheme } from '../shared/matching.mjs'
import { baseQuestions, details, followUpQuestions, type Question } from './questions'

function touches(rule: Rule, field: Field): boolean {
  return rule.field === field || (rule.conditions ?? []).some(condition => touches(condition, field))
}
function scoreField(field: Field, catalog: Scheme[], profile: Profile, current: ReturnType<typeof matchSchemes>) {
  const statuses = new Map(current.map(match => [match.id, match.status]))
  return catalog.filter(scheme => {
    if (statuses.get(scheme.id) === 'ineligible') return false
    const rules = [applicabilityRule(scheme), ...scheme.rules].filter((rule): rule is Rule => Boolean(rule))
    return rules.some(rule => touches(rule, field) && ruleOutcome(rule, profile) === 'unknown')
  }).length
}

export function Blindspots({ schemes, profile, onAnswer, compact = false }: { schemes: Scheme[]; profile: Profile; onAnswer: (field: Field, value: string) => void; compact?: boolean }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const candidates = new Map<Field, Question>()
  for (const question of [...baseQuestions, ...details, ...followUpQuestions(schemes, profile, '')]) candidates.set(question.field, question)
  const current = matchSchemes(schemes, profile)
  const ranked = [...candidates.entries()]
    .filter(([field]) => profile[field] === undefined || profile[field] === 'unknown')
    .map(([field, question]) => ({ field, question, score: scoreField(field, schemes, profile, current) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, compact ? 3 : 5)

  return <section className={`blindspot-panel${compact ? ' compact' : ''}`} aria-labelledby={compact ? 'compass-blindspot-title' : 'blindspot-title'}>
    <div className="blindspot-heading"><span className="blindspot-icon"><CircleHelp size={19} /></span><div><span>WELFARE BLINDSPOT DETECTOR</span><h2 id={compact ? 'compass-blindspot-title' : 'blindspot-title'}>{compact ? 'Which answer could clarify more?' : 'A few answers could clarify more.'}</h2><p>Ranked by the number of non-ineligible schemes with an unresolved rule that uses this field. Unknown is not eligible.</p></div></div>
    {ranked.length === 0 ? <p className="blindspot-empty">No unanswered fields currently map to an unresolved published rule in this catalogue.</p> : <ol className="blindspot-list">{ranked.map(({ field, question, score }, index) => {
      const value = drafts[field] ?? ''
      return <li key={field}><span className="blindspot-rank">{String(index + 1).padStart(2, '0')}</span><div className="blindspot-question"><strong>{question.label}</strong><small>Could clarify up to {score} {score === 1 ? 'scheme' : 'schemes'}</small></div><div className="blindspot-answer">{question.options
        ? <select aria-label={question.label} value={value} onChange={event => setDrafts(previous => ({ ...previous, [field]: event.target.value }))}><option value="">Choose an answer…</option>{question.options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
        : <input aria-label={question.label} type="number" min={0} max={120} placeholder="Age" value={value} onChange={event => setDrafts(previous => ({ ...previous, [field]: event.target.value }))} />}
        <button disabled={!value} onClick={() => { onAnswer(field, value); setDrafts(previous => { const next = { ...previous }; delete next[field]; return next }) }}>Apply <ArrowRight size={14} /></button></div></li>
    })}</ol>}
  </section>
}
