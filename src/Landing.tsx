import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness,
  ClipboardCheck, FileCheck2, GraduationCap, HeartPulse, House, Landmark,
  Leaf, LockKeyhole, Search, Users, Wallet, type LucideIcon,
} from 'lucide-react'
import { categories } from '../shared/catalog.mjs'
import type { Scheme } from '../shared/matching.mjs'

const categoryIcons: Record<string, LucideIcon> = {
  'Education and scholarships': GraduationCap,
  'Employment and skills': BriefcaseBusiness,
  'Healthcare and insurance': HeartPulse,
  'Women and child welfare': Users,
  'Agriculture and rural development': Leaf,
  'Financial assistance and pensions': Wallet,
  'Housing and basic necessities': House,
  'Tamil Nadu welfare': Landmark,
}

export function Landing({ schemes, loading, error, retry, onStart, onExplore, onCompass, onFamily, onCategory }: {
  schemes: Scheme[]
  loading: boolean
  error: string
  retry: () => void
  onStart: () => void
  onExplore: () => void
  onCompass: () => void
  onFamily: () => void
  onCategory: (category: string) => void
}) {
  const featured = schemes.find(scheme => scheme.id === 'pudhumai-penn')
  const documents = featured?.documents.slice(0, 3) ?? []
  const categoriesWithCounts = categories.map(category => ({
    name: category,
    count: schemes.filter(scheme => scheme.category === category).length,
  })).filter(category => category.count > 0)

  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="shell landing-hero-grid">
          <div className="landing-copy">
            <p className="landing-eyebrow"><span /> Government welfare, simplified</p>
            <h1>Your rights.<br />Your benefits.<br /><em>Within reach.</em></h1>
            <p className="landing-lede">Discover government schemes you may qualify for, understand your eligibility, and know exactly what you need to apply. All in one place.</p>
            <div className="landing-actions">
              <button className="button primary landing-primary" onClick={onStart}>Find my benefits <ArrowRight size={18} aria-hidden="true" /></button>
              <button className="landing-secondary" onClick={onExplore}>Explore schemes <ArrowUpRight size={16} aria-hidden="true" /></button>
            </div>
            <p className="landing-privacy"><LockKeyhole size={15} aria-hidden="true" /> No sign-in. Your answers aren’t saved.</p>
          </div>

          <div className="landing-preview-wrap" aria-label="Illustrative scheme and document-readiness preview">
            <div className="preview-index">01 <span>HOW HAQCHECK HELPS</span></div>
            <article className="preview-card">
              <div className="preview-card-head"><span><Landmark size={16} aria-hidden="true" /> Scheme example</span><span className="preview-dot">Illustrative</span></div>
              <p className="preview-category">TAMIL NADU · EDUCATION</p>
              <h2>{featured?.title ?? 'Find support for your next step'}</h2>
              <p className="preview-benefit">{featured?.benefit ?? 'Explore published government benefits'}</p>
              <div className="preview-rule"><BadgeCheck size={18} aria-hidden="true" /><span><strong>Clear eligibility guidance</strong><small>See what matches and what still needs confirmation.</small></span></div>
              <div className="preview-checklist">
                <div className="preview-check-head"><span><ClipboardCheck size={16} aria-hidden="true" /> Application readiness</span><small>Example only</small></div>
                <div className="preview-progress"><span /></div>
                <p className="preview-ready">1 of {documents.length || 3} example items ready</p>
                <ul>{(documents.length ? documents : [
                  { id: 'identity', name: 'Identity document' },
                  { id: 'income', name: 'Income evidence' },
                  { id: 'application', name: 'Application details' },
                ]).map((document, index) => (
                  <li key={document.id}><span className={index === 0 ? 'preview-box is-checked' : 'preview-box'}>{index === 0 && <FileCheck2 size={13} aria-hidden="true" />}</span>{document.name}</li>
                ))}</ul>
              </div>
              <p className="preview-disclaimer">Illustrative interface only · Not an eligibility result</p>
            </article>
            <div className="preview-stamp"><BookOpen size={16} aria-hidden="true" /><span>OFFICIAL SOURCES<br />AT EVERY STEP</span></div>
          </div>
        </div>
      </section>

      <section className="landing-trust" aria-label="HaqCheck at a glance">
        <div className="shell landing-trust-grid">
          <div className="trust-count"><strong>{loading ? '—' : schemes.length || 'Unavailable'}</strong><span>government schemes</span></div>
          <div><Landmark size={19} aria-hidden="true" /><span>Central and state<br />welfare schemes</span></div>
          <div><BadgeCheck size={19} aria-hidden="true" /><span>Official government<br />sources</span></div>
          <div><HeartPulse size={19} aria-hidden="true" /><span>Free to use<br />for everyone</span></div>
        </div>
      </section>

      <section className="landing-problem shell" aria-labelledby="problem-title">
        <div className="landing-section-label"><span>THE NEED</span><i /></div>
        <div className="landing-problem-grid">
          <h2 id="problem-title">Finding a benefit shouldn’t be harder than receiving it.</h2>
          <div className="landing-problem-copy">
            <p>Support is spread across portals, notices and departments. Eligibility rules can be difficult to compare, and an incomplete document list can stall an application.</p>
            <p className="landing-answer">HaqCheck brings discovery, understandable criteria and application readiness into one calm, practical guide.</p>
          </div>
        </div>
        <div className="landing-frictions">
          <p><span>01</span> Information scattered across government portals</p>
          <p><span>02</span> Eligibility written in complex programme rules</p>
          <p><span>03</span> Uncertainty about what to prepare next</p>
        </div>
      </section>

      <section className="landing-how" id="how-it-works" aria-labelledby="how-title">
        <div className="shell">
          <div className="landing-section-label"><span>A CLEARER WAY FORWARD</span><i /></div>
          <div className="landing-how-head"><h2 id="how-title">From questions<br />to a next step.</h2><p>Start where you are. Skip what you don’t know. See the evidence behind every suggestion.</p></div>
          <div className="landing-steps">
            <article><span className="step-number">01</span><GraduationCap size={24} aria-hidden="true" /><h3>Tell us about yourself</h3><p>Answer a few simple questions about your background. You can skip any answer.</p></article>
            <article><span className="step-number">02</span><Search size={24} aria-hidden="true" /><h3>Discover your benefits</h3><p>Find relevant schemes with transparent, source-linked eligibility explanations.</p></article>
            <article><span className="step-number">03</span><ClipboardCheck size={24} aria-hidden="true" /><h3>Get application-ready</h3><p>Understand which documents may be needed, then continue to the official application route.</p></article>
          </div>
        </div>
      </section>

      <section className="landing-categories shell" aria-labelledby="category-title">
        <div className="landing-section-label"><span>EXPLORE WHAT MATTERS TO YOU</span><i /></div>
        <div className="landing-category-head"><h2 id="category-title">Support for every<br />part of life.</h2><button className="landing-inline-link" onClick={onExplore}>See all schemes <ArrowRight size={16} aria-hidden="true" /></button></div>
        <div className="landing-category-grid">
          {loading && categoriesWithCounts.length === 0 && <p className="landing-catalog-message" role="status">Loading scheme categories…</p>}
          {!loading && error && categoriesWithCounts.length === 0 && <div className="landing-catalog-message" role="alert"><p>{error}</p><button className="landing-inline-link" onClick={retry}>Try again <ArrowRight size={16} aria-hidden="true" /></button></div>}
          {categoriesWithCounts.map(({ name, count }) => {
            const Icon = categoryIcons[name] ?? Landmark
            return <button className="landing-category" key={name} onClick={() => onCategory(name)}>
              <Icon size={22} aria-hidden="true" />
              <span>{name}</span>
              <small>{count} {count === 1 ? 'scheme' : 'schemes'}</small>
              <ArrowUpRight className="category-arrow" size={17} aria-hidden="true" />
            </button>
          })}
        </div>
      </section>

      <section className="landing-engine" aria-labelledby="engine-title">
        <div className="shell landing-engine-grid">
          <div className="landing-engine-copy">
            <div className="landing-section-label"><span>THE HAQCHECK DIFFERENCE</span><i /></div>
            <p className="landing-engine-kicker">APPLICATION READINESS ENGINE</p>
            <h2 id="engine-title">Beyond discovery.<br /><em>Towards access.</em></h2>
            <p>Knowing a scheme exists is only the start. HaqCheck lays out the published criteria, shows where answers need confirmation and turns verified document guidance into a practical checklist.</p>
            <button className="landing-inline-link" onClick={onStart}>Check my eligibility <ArrowRight size={16} aria-hidden="true" /></button>
            <button className="button outline landing-compass-cta" onClick={onCompass}>Explore HaqCheck Compass <ArrowRight size={17} aria-hidden="true" /></button>
            <button className="button outline landing-family-cta" onClick={onFamily}>Plan across your family <ArrowRight size={17} aria-hidden="true" /></button>
            <p className="landing-passport-note">Compass can reveal high-impact unanswered questions. HaqCheck Family helps plan across a household, and the Welfare Passport turns your results into a source-linked action report.</p>
          </div>
          <div className="engine-paper">
            <p className="engine-example"><span /> Illustrative example · no personal data</p>
            <div className="engine-title-row"><span className="engine-icon"><ClipboardCheck size={20} aria-hidden="true" /></span><div><p>DOCUMENT READINESS</p><h3>{featured?.title ?? 'Your application checklist'}</h3></div></div>
            <div className="engine-meter-label"><span>Example checklist</span><strong>1 of {documents.length || 3} prepared</strong></div>
            <div className="preview-progress engine-meter"><span /></div>
            <ul className="engine-docs">{(documents.length ? documents : [
              { id: 'identity', name: 'Identity document' },
              { id: 'income', name: 'Income evidence' },
              { id: 'application', name: 'Application details' },
            ]).map((document, index) => <li key={document.id}>
              <span className={index === 0 ? 'engine-check complete' : 'engine-check'}>{index === 0 && <FileCheck2 size={14} aria-hidden="true" />}</span>
              <span>{document.name}<small>{index === 0 ? 'Marked prepared in this example' : 'Check the official requirements'}</small></span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </li>)}</ul>
            <p className="engine-privacy"><LockKeyhole size={14} aria-hidden="true" /> Your answers stay in your browser session.</p>
          </div>
        </div>
      </section>

      <section className="landing-final">
        <div className="shell landing-final-inner">
          <p className="landing-eyebrow"><span /> A little clarity can change what comes next</p>
          <h2>Your next opportunity<br /><em>starts here.</em></h2>
          <p>Discover the government benefits that could make a difference in your life.</p>
          <button className="button landing-final-button" onClick={onStart}>Check my eligibility <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </section>
    </div>
  )
}
