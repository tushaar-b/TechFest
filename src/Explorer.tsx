import { ArrowRight, BriefcaseBusiness, ChevronDown, GraduationCap, HeartPulse, House, Landmark, Leaf, Search, Users } from 'lucide-react'
import { categories, filterSchemes } from '../shared/catalog.mjs'
import { regionNames, regions } from '../shared/geography.mjs'
import type { Scheme } from '../shared/matching.mjs'

const categoryIcons = [GraduationCap, BriefcaseBusiness, HeartPulse, Users, Leaf, Landmark, House, Landmark]

export function schemeLocation(scheme: Scheme) {
  if (scheme.states.includes('all')) return 'Across India'
  return scheme.states.length === 1 ? (regionNames[scheme.states[0]] ?? scheme.states[0]) : 'Selected states and UTs'
}

type Filters = { query: string; category: string; state: string; scope: string }
export function Explorer({ schemes, loading, error, retry, open, filters, changeFilters }: {
  schemes: Scheme[]
  loading: boolean
  error: string
  retry: () => void
  open: (scheme: Scheme) => void
  filters: Filters
  changeFilters: (value: Filters) => void
}) {
  const { query, category, state, scope } = filters
  const results = filterSchemes(schemes, filters)
  const active = Boolean(query || category || state || scope)
  const change = (key: keyof Filters, value: string) => changeFilters({ ...filters, [key]: value })
  const reset = () => changeFilters({ query: '', category: '', state: '', scope: '' })

  return (
    <section className="explorer">
      <div className="explorer-hero">
        <div className="shell">
          <div className="explorer-intro"><h1 tabIndex={-1}>Explore schemes.</h1><p>Find government support by need, location or scheme name. Each entry links to official guidance and tells you what still needs confirmation.</p></div>
          <label className="explore-search">
            <Search size={22} aria-hidden="true" /><span className="sr-only">Search schemes</span>
            <input type="search" value={query} onChange={event => change('query', event.target.value)} placeholder="Search for a loan, pension or scheme name" />
          </label>
        </div>
      </div>
      <div className="shell explorer-body">
        <div className="explore-filters">
          {([
            ['Category', category, 'category', categories.map(value => [value, value])],
            ['State or UT', state, 'state', regions],
            ['Government', scope, 'scope', [['Central', 'Central government'], ['State', 'State government']]],
          ] as const).map(([label, value, key, options]) => (
            <label className="explore-filter" key={label}>
              <span>{label}</span>
              <div className="select-wrap">
                <select value={value} onChange={event => change(key, event.target.value)}>
                  <option value="">All</option>
                  {options.map(([value, name]) => <option value={value} key={value}>{name}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </label>
          ))}
          {active && <button className="back-link reset-filters" onClick={reset}>Clear filters</button>}
        </div>
        {loading ? <p role="status">Loading schemes…</p> : error ? <div className="error-box" role="alert"><p>{error}</p><button className="button outline" onClick={retry}>Try again</button></div> : <>
          <p className="explore-count" role="status">{active ? `${results.length} of ${schemes.length}` : schemes.length} {results.length === 1 && !active ? 'scheme' : 'schemes'}</p>
          {results.length === 0 ? <div className="explore-empty"><h2>No schemes found</h2><p>Try another search or reset the filters.</p><button className="button outline" onClick={reset}>Clear all filters</button></div> :
            <ul className="explore-grid">
              {results.map(scheme => {
                const Icon = categoryIcons[categories.indexOf(scheme.category)] ?? Landmark
                return <li className="explore-card" key={scheme.id}>
                  <div className="explore-card-top"><span className="scheme-icon"><Icon size={20} aria-hidden="true" /></span><span>{scheme.scope} · {schemeLocation(scheme)}</span></div>
                  <p className="scheme-meta">{scheme.category}</p>
                  <h2><a href={`#/schemes/${scheme.id}`} onClick={event => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    open(scheme)
                  }}>{scheme.title}</a></h2>
                  <p>{scheme.summary}</p>
                  <div className="explore-card-bottom"><strong>{scheme.type}</strong><ArrowRight size={19} aria-hidden="true" /></div>
                </li>
              })}
            </ul>}
        </>}
      </div>
    </section>
  )
}
