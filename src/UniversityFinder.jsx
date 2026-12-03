import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, GraduationCap, MapPin, Search, X } from 'lucide-react'
import ImageWithFallback from './ImageWithFallback.jsx'
import { universities } from './universities.js'
import { universityLogos } from './universityLogos.js'
import './UniversityFinder.css'

// Graduates throwing their caps (Unsplash).
const HERO_IMAGE = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1800&q=80'
const PAGE_SIZE = 30
const TOP_COUNTRY_COUNT = 8

// Lower-case and strip accents so "jyvaskyla" finds "Jyväskylä".
const normalize = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// A–Z by name, ignoring leading pathway-provider tags like "(INTO)" or "(Shorelight)".
const sortKey = (name) => normalize(name.replace(/^\(.*?\)\s*/, '').replace(/^the\s+/i, ''))
// Universities with a logo come first (so the first pages show logos), then the rest; each group A–Z.
const indexed = universities
  .map((uni) => ({
    ...uni,
    logo: universityLogos[uni.name],
    haystack: normalize(`${uni.name} ${uni.country}`),
    sortKey: sortKey(uni.name),
  }))
  .sort((a, b) => Number(!a.logo) - Number(!b.logo) || a.sortKey.localeCompare(b.sortKey))

const countryCounts = Object.entries(
  universities.reduce((counts, { country }) => ({ ...counts, [country]: (counts[country] || 0) + 1 }), {}),
).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
const topCountries = countryCounts.slice(0, TOP_COUNTRY_COUNT)
const otherCountries = countryCounts.slice(TOP_COUNTRY_COUNT).sort((a, b) => a[0].localeCompare(b[0]))

const initialsOf = (name) => {
  const plain = name.replace(/\(.*?\)/g, '').trim()
  const acronym = plain.split(/[\s,]+/)[0]
  if (/^[A-Z]{2,4}$/.test(acronym)) return acronym.slice(0, 3)
  return initialsFromWords(plain)
}
const initialsFromWords = (name) => name
  .split(/[\s-]+/)
  .filter((word) => /^[A-Z]/.test(word) && !['The', 'Of'].includes(word))
  .slice(0, 2)
  .map((word) => word[0])
  .join('') || name[0]

const badgeColors = ['#088cd0', '#111827', '#c81f32', '#0670b4', '#5cb8ea', '#1f2937']
const colorFor = (country) => badgeColors[[...country].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % badgeColors.length]

// Bold the parts of the name that match the search words.
function Highlight({ text, words }) {
  if (!words.length) return text
  const normalized = normalize(text)
  const marks = new Array(text.length).fill(false)
  words.forEach((word) => {
    let from = normalized.indexOf(word)
    while (from !== -1) {
      for (let i = from; i < from + word.length; i += 1) marks[i] = true
      from = normalized.indexOf(word, from + word.length)
    }
  })
  const pieces = []
  let start = 0
  for (let i = 1; i <= text.length; i += 1) {
    if (i === text.length || marks[i] !== marks[start]) {
      const piece = text.slice(start, i)
      pieces.push(marks[start] ? <mark key={start}>{piece}</mark> : piece)
      start = i
    }
  }
  return pieces
}

export default function UniversityFinder() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const country = params.get('country') || ''
  const [visible, setVisible] = useState(PAGE_SIZE)
  const deferredQuery = useDeferredValue(query)

  const updateParams = (next) => {
    const merged = { q: query, country, ...next }
    const clean = Object.fromEntries(Object.entries(merged).filter(([, value]) => value))
    setParams(clean, { replace: true })
    setVisible(PAGE_SIZE)
  }

  const words = useMemo(() => normalize(deferredQuery).split(/\s+/).filter(Boolean), [deferredQuery])
  const results = useMemo(
    () => indexed.filter((uni) => (!country || uni.country === country) && words.every((word) => uni.haystack.includes(word))),
    [words, country],
  )

  return (
    <article className="inner-page uf-page">
      <section className="uf-hero">
        <ImageWithFallback className="uf-hero-image" src={HERO_IMAGE} alt="" decoding="async" fetchPriority="high" />
        <div className="uf-hero-inner">
          <p className="uf-eyebrow"><GraduationCap aria-hidden="true" /> Partner Universities</p>
          <h1>Find your university</h1>
          <p className="uf-lead">
            Search {universities.length} universities and colleges across {countryCounts.length} countries that G-TEC Global Campus works with.
          </p>
          <form className="uf-search" role="search" onSubmit={(event) => event.preventDefault()}>
            <Search className="uf-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => updateParams({ q: event.target.value })}
              placeholder="Search by name, city or country, e.g. Deakin, Toronto, Ireland"
              aria-label="Search universities"
              autoFocus
            />
            {query && (
              <button type="button" className="uf-clear" onClick={() => updateParams({ q: '' })} aria-label="Clear search"><X /></button>
            )}
          </form>
        </div>
      </section>

      <section className="uf-body">
        <div className="uf-filters" role="group" aria-label="Filter by country">
          <button type="button" className={!country ? 'is-active' : undefined} aria-pressed={!country} onClick={() => updateParams({ country: '' })}>
            All countries <span>{universities.length}</span>
          </button>
          {topCountries.map(([name, count]) => (
            <button key={name} type="button" className={country === name ? 'is-active' : undefined} aria-pressed={country === name} onClick={() => updateParams({ country: country === name ? '' : name })}>
              {name} <span>{count}</span>
            </button>
          ))}
          <label className={`uf-more${otherCountries.some(([name]) => name === country) ? ' is-active' : ''}`}>
            <span className="sr-only">More countries</span>
            <select value={otherCountries.some(([name]) => name === country) ? country : ''} onChange={(event) => updateParams({ country: event.target.value })}>
              <option value="">More countries…</option>
              {otherCountries.map(([name, count]) => <option key={name} value={name}>{name} ({count})</option>)}
            </select>
          </label>
        </div>

        <p className="uf-count" aria-live="polite">
          {results.length === 0
            ? 'No universities found'
            : <>Showing <strong>{Math.min(visible, results.length)}</strong> of <strong>{results.length}</strong> {results.length === 1 ? 'university' : 'universities'}{country && <> in <strong>{country}</strong></>}</>}
        </p>

        {results.length > 0 ? (
          <ul className="uf-grid">
            {results.slice(0, visible).map((uni) => (
              <li key={`${uni.name}-${uni.country}`} className="uf-card">
                {uni.logo ? (
                  <span className="uf-badge uf-badge-logo" aria-hidden="true">
                    <img src={uni.logo} alt="" width="40" height="40" loading="lazy" decoding="async" />
                  </span>
                ) : (
                  <span className="uf-badge" style={{ '--badge': colorFor(uni.country) }} aria-hidden="true">{initialsOf(uni.name)}</span>
                )}
                <div className="uf-card-copy">
                  <h3><Highlight text={uni.name} words={words} /></h3>
                  <button type="button" className="uf-country" onClick={() => updateParams({ country: uni.country })}>
                    <MapPin aria-hidden="true" /> {uni.country}
                  </button>
                </div>
                <Link className="uf-ask" to="/contact/" aria-label={`Ask about ${uni.name}`}>Ask <ArrowRight aria-hidden="true" /></Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="uf-empty">
            <Search aria-hidden="true" />
            <h2>We couldn't find “{query}”{country && ` in ${country}`}</h2>
            <p>Try a shorter name or a different spelling, or ask our counsellors. We may still be able to help with that university.</p>
            <div className="uf-empty-actions">
              <button type="button" className="uf-btn uf-btn-ghost" onClick={() => updateParams({ q: '', country: '' })}>Clear search</button>
              <Link className="uf-btn uf-btn-primary" to="/contact/">Ask a counsellor <ArrowRight aria-hidden="true" /></Link>
            </div>
          </div>
        )}

        {visible < results.length && (
          <div className="uf-more-wrap">
            <button type="button" className="uf-btn uf-btn-ghost" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, results.length - visible)} more
            </button>
          </div>
        )}

        <div className="uf-cta">
          <div>
            <h2>Found a university you like?</h2>
            <p>Our counsellors will check your eligibility, courses, fees and intakes, and help you apply. It's free.</p>
          </div>
          <Link className="uf-btn uf-btn-light" to="/contact/">Book free counselling <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
    </article>
  )
}
