import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Briefcase, Building2, Calculator, CalendarDays, Check, ChevronDown, Clock,
  FileText, Globe, GraduationCap, HeartHandshake, Home, Landmark, Languages, Laptop, MapPin, Plane,
  ShieldCheck, Sparkles, Users, Wallet,
} from 'lucide-react'
import ImageWithFallback from './ImageWithFallback.jsx'
import EnquiryPopup from './EnquiryForm.jsx'
import {
  accommodationCountries, accommodationSteps, accommodationTypes,
  applyDocuments, applyFaqs, applyIntakes, applySteps,
  lenderTypes, loanCovers, loanDocuments, loanFaqs, loanHighlights, loanRepayment, loanSteps, loanTypes,
  whyChecklist, whyFaqs, whyReasons, whySkills, whyStats,
} from './content/guideContent.js'
import './SitePages.css'
import './GuidePages.css'

const ICONS = {
  Briefcase, Building2, Globe, GraduationCap, HeartHandshake, Home, Languages, Laptop, Plane, ShieldCheck, Sparkles, Users, Wallet,
}

const HERO_IMAGES = {
  why: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80',
  apply: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1920&q=80',
  loan: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1920&q=80',
  accommodation: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1920&q=80',
}

function GuideHero({ image, eyebrow, title, highlight, lead, stats }) {
  return (
    <header className="sp-hero sp-hero-photo gp-hero">
      <ImageWithFallback className="sp-hero-bg" src={image} alt="" />
      <div className="sp-hero-inner">
        <p className="sp-eyebrow sp-eyebrow-light">{eyebrow}</p>
        <h1>{title} <span>{highlight}</span></h1>
        <p className="sp-hero-lead">{lead}</p>
        {stats && (
          <div className="sp-hero-stats">
            {stats.map(([value, label]) => <span key={label}><strong>{value}</strong> {label}</span>)}
          </div>
        )}
      </div>
    </header>
  )
}

function SectionHead({ eyebrow, title, text, center }) {
  return (
    <div className={`sp-section-head${center ? ' gp-center' : ''}`}>
      <p className="sp-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {text && <p className="gp-section-text">{text}</p>}
    </div>
  )
}

function Faqs({ items }) {
  return (
    <div className="sp-faqs">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}<ChevronDown aria-hidden="true" /></summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}

function Consult({ title, text, cta = 'Book free counselling' }) {
  return (
    <section className="sp-wrap gp-consult-wrap">
      <div className="sp-consult">
        <div>
          <p className="sp-eyebrow sp-eyebrow-light">Let’s talk</p>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <Link className="sp-btn sp-btn-light" to="/contact/">{cta} <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  )
}

/* ====================================================================
   /why-study-abroad/
   ==================================================================== */
export function WhyStudyAbroadPage() {
  return (
    <article className="sp-page gp-page">
      <GuideHero
        image={HERO_IMAGES.why}
        eyebrow="Student guide"
        title="Why study"
        highlight="abroad?"
        lead="An international degree is more than a qualification. It opens doors to global careers, new perspectives and a network that lasts a lifetime."
      />

      <section className="gp-stat-band" aria-label="At a glance">
        {whyStats.map(([value, label]) => (
          <div key={label}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </section>

      <section className="sp-wrap">
        <SectionHead eyebrow="Six good reasons" title="What studying abroad gives you" />
        <ul className="gp-card-grid">
          {whyReasons.map(([icon, title, text], index) => {
            const Icon = ICONS[icon]
            return (
              <li key={title} className="gp-reason-card">
                <span className="gp-reason-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="sp-benefit-icon"><Icon aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="gp-split-band">
        <div className="sp-wrap gp-split">
          <div>
            <p className="sp-eyebrow">Skills employers value</p>
            <h2>You come home with more than a degree</h2>
            <p className="gp-section-text">Living and studying in a new country builds the practical, personal and professional skills that recruiters look for in every industry.</p>
            <ul className="gp-check-list">
              {whySkills.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}
            </ul>
          </div>
          <div className="gp-quiz">
            <h3><Sparkles aria-hidden="true" /> Is studying abroad right for you?</h3>
            <p>If most of these sound like you, you’re ready to start planning.</p>
            <ol>
              {whyChecklist.map((item) => <li key={item}>{item}</li>)}
            </ol>
            <Link className="sp-btn gp-btn-blue" to="/how-to-apply/">See how to apply <ArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="sp-wrap gp-faq-wrap">
        <SectionHead eyebrow="FAQ" title="Common questions" />
        <Faqs items={whyFaqs} />
      </section>

      <Consult title="Not sure where to start?" text="Talk to a G-TEC counsellor for free. We’ll help you compare countries, courses and costs." />
    </article>
  )
}

/* ====================================================================
   /how-to-apply/
   ==================================================================== */
export function HowToApplyPage() {
  const [docTab, setDocTab] = useState(applyDocuments[0][0])
  const activeDocs = applyDocuments.find(([name]) => name === docTab)[1]

  return (
    <article className="sp-page gp-page">
      <GuideHero
        image={HERO_IMAGES.apply}
        eyebrow="Student guide"
        title="How do I"
        highlight="apply?"
        lead="Eight clear steps from your first counselling session to your flight. Start 10–12 months before your intake, and we’ll guide you through each one."
        stats={[['08', 'steps'], ['10–12', 'months to plan'], ['Free', 'counselling']]}
      />

      <section className="sp-wrap">
        <SectionHead eyebrow="Your application timeline" title="From first question to first lecture" />
        <ol className="gp-timeline">
          {applySteps.map((step, index) => (
            <li key={step.title}>
              <span className="gp-timeline-dot">{index + 1}</span>
              <div className="gp-timeline-card">
                <span className="gp-when"><Clock aria-hidden="true" />{step.when}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="gp-split-band">
        <div className="sp-wrap">
          <SectionHead eyebrow="Checklist" title="Documents you’ll need" text="Keep scanned copies of everything. We check each document before it is submitted." />
          <div className="gp-tabs" role="tablist" aria-label="Document categories">
            {applyDocuments.map(([name]) => (
              <button key={name} type="button" role="tab" aria-selected={docTab === name} className={docTab === name ? 'is-active' : undefined} onClick={() => setDocTab(name)}>
                {name}
              </button>
            ))}
          </div>
          <ul className="gp-doc-list" role="tabpanel">
            {activeDocs.map((doc) => <li key={doc}><FileText aria-hidden="true" />{doc}</li>)}
          </ul>
        </div>
      </section>

      <section className="sp-wrap">
        <SectionHead eyebrow="Intakes" title="When can you start?" text="Main university intakes in popular destinations. Deadlines are usually 4–8 months before the intake." />
        <div className="gp-table-wrap">
          <table className="gp-table">
            <thead><tr><th scope="col">Country</th><th scope="col">Main intake</th><th scope="col">Second intake</th><th scope="col">Other</th></tr></thead>
            <tbody>
              {applyIntakes.map(([country, ...intakes]) => (
                <tr key={country}><th scope="row">{country}</th>{intakes.map((intake, i) => <td key={i}>{intake}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sp-wrap gp-faq-wrap">
        <SectionHead eyebrow="FAQ" title="Application questions" />
        <Faqs items={applyFaqs} />
      </section>

      <Consult title="Ready to begin your application?" text="Book a free session and get a personalised shortlist and timeline for your intake." />
    </article>
  )
}

/* ====================================================================
   /education-loan/
   ==================================================================== */
const flagUrl = (code, width = 40) => `https://flagcdn.com/w${width}/${code}.png`

const inr = (value) => `₹${Math.round(value).toLocaleString('en-IN')}`

function EmiCalculator() {
  const [amount, setAmount] = useState(2500000)
  const [rate, setRate] = useState(10.5)
  const [years, setYears] = useState(10)
  const [moratorium, setMoratorium] = useState(30)
  const [payInterest, setPayInterest] = useState(false)

  const result = useMemo(() => {
    // Interest accrued during the course + grace period (simple interest) is added to the
    // principal unless the student pays it as it falls due.
    const moratoriumInterest = amount * (rate / 100) * (moratorium / 12)
    const principal = payInterest ? amount : amount + moratoriumInterest
    const r = rate / 12 / 100
    const n = years * 12
    const emi = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1)
    const totalEmi = emi * n
    const paidDuringStudy = payInterest ? moratoriumInterest : 0
    return {
      emi,
      monthlyStudyInterest: payInterest ? amount * (rate / 100) / 12 : 0,
      totalInterest: totalEmi + paidDuringStudy - amount,
      total: totalEmi + paidDuringStudy,
    }
  }, [amount, rate, years, moratorium, payInterest])

  const sliders = [
    ['Loan amount', amount, setAmount, 500000, 15000000, 100000, inr(amount)],
    ['Interest rate', rate, setRate, 7, 16, 0.05, `${rate.toFixed(2)}%`],
    ['Repayment tenure', years, setYears, 1, 15, 1, `${years} years`],
    ['Course + grace period', moratorium, setMoratorium, 6, 72, 6, `${moratorium} months`],
  ]
  const interestShare = Math.min(100, (result.totalInterest / result.total) * 100)

  return (
    <div className="gp-calc">
      <div className="gp-calc-inputs">
        {sliders.map(([label, value, setter, min, max, step, display]) => (
          <label key={label} className="gp-range">
            <span><b>{label}</b><output>{display}</output></span>
            <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => setter(Number(event.target.value))} />
          </label>
        ))}
        <label className="gp-toggle">
          <input type="checkbox" checked={payInterest} onChange={(event) => setPayInterest(event.target.checked)} />
          <span>I will pay simple interest while studying</span>
        </label>
      </div>
      <div className="gp-calc-result" aria-live="polite">
        <p>Estimated monthly EMI</p>
        <strong>{inr(result.emi)}</strong>
        {payInterest && <small>+ about {inr(result.monthlyStudyInterest)}/month interest during your studies</small>}
        <div className="gp-calc-bar" aria-hidden="true"><span style={{ width: `${100 - interestShare}%` }} /></div>
        <dl>
          <div><dt><i className="gp-key gp-key-principal" />Principal</dt><dd>{inr(amount)}</dd></div>
          <div><dt><i className="gp-key gp-key-interest" />Total interest</dt><dd>{inr(result.totalInterest)}</dd></div>
          <div><dt>Total repayment</dt><dd>{inr(result.total)}</dd></div>
        </dl>
        <p className="gp-calc-note">Estimate only. Your actual rate and EMI depend on the lender and your profile.</p>
      </div>
    </div>
  )
}

export function EducationLoanPage() {
  const docTabs = Object.keys(loanDocuments)
  const [docTab, setDocTab] = useState(docTabs[0])

  return (
    <article className="sp-page gp-page">
      <GuideHero
        image={HERO_IMAGES.loan}
        eyebrow="Fund your future"
        title="Education loans for"
        highlight="studying abroad"
        lead="Compare banks and NBFCs, understand collateral and co-applicant rules, and estimate your EMI before you apply. Our team guides you from eligibility check to disbursal."
        stats={loanHighlights}
      />

      <section className="sp-wrap">
        <SectionHead eyebrow="Choose your loan" title="Secured or unsecured?" text="Both types can cover your full cost of study. The right one depends on whether you can offer collateral and how quickly you need the sanction." />
        <div className="gp-compare">
          {loanTypes.map((type) => (
            <div key={type.name} className="gp-compare-card">
              <span className="gp-pill">{type.tag}</span>
              <h3>{type.name}</h3>
              <p>{type.summary}</p>
              <ul className="gp-check-list">
                {type.points.map((point) => <li key={point}><Check aria-hidden="true" />{point}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="gp-split-band">
        <div className="sp-wrap">
          <SectionHead eyebrow="Lenders" title="Who lends for study abroad?" text="Indicative ranges for Indian students. Rates are linked to RBI policy and change regularly." />
          <div className="gp-lender-grid">
            {lenderTypes.map((lender) => (
              <div key={lender.name} className="gp-lender">
                <Landmark aria-hidden="true" />
                <h3>{lender.name}</h3>
                <dl>
                  <div><dt>Interest</dt><dd>{lender.rate}</dd></div>
                  <div><dt>Loan amount</dt><dd>{lender.amount}</dd></div>
                  <div><dt>Sanction time</dt><dd>{lender.speed}</dd></div>
                </dl>
                <p>{lender.best}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-wrap">
        <SectionHead eyebrow={<><Calculator aria-hidden="true" /> EMI calculator</>} title="Estimate your repayments" />
        <EmiCalculator />
      </section>

      <section className="sp-wrap gp-pt0">
        <SectionHead eyebrow="What’s covered" title="One loan, your full cost of study" />
        <ul className="gp-card-grid gp-card-grid-compact">
          {loanCovers.map(([icon, title, text]) => {
            const Icon = ICONS[icon]
            return (
              <li key={title} className="gp-reason-card">
                <span className="sp-benefit-icon"><Icon aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="gp-split-band">
        <div className="sp-wrap gp-split">
          <div>
            <p className="sp-eyebrow">How it works</p>
            <h2>Five steps to your sanction letter</h2>
            <ol className="gp-steps">
              {loanSteps.map(([title, text], index) => (
                <li key={title}><span>{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>
              ))}
            </ol>
          </div>
          <div>
            <p className="sp-eyebrow">Documents</p>
            <h2>What to keep ready</h2>
            <div className="gp-tabs gp-tabs-wrap" role="tablist" aria-label="Loan document categories">
              {docTabs.map((name) => (
                <button key={name} type="button" role="tab" aria-selected={docTab === name} className={docTab === name ? 'is-active' : undefined} onClick={() => setDocTab(name)}>
                  {name}
                </button>
              ))}
            </div>
            <ul className="gp-doc-list gp-doc-list-single" role="tabpanel">
              {loanDocuments[docTab].map((doc) => <li key={doc}><FileText aria-hidden="true" />{doc}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="sp-wrap">
        <SectionHead eyebrow="Repayment" title="Study now, repay after you graduate" />
        <ul className="gp-repay-grid">
          {loanRepayment.map(([title, text]) => (
            <li key={title}><CalendarDays aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ul>
      </section>

      <section className="sp-wrap gp-faq-wrap">
        <SectionHead eyebrow="FAQ" title="Education loan questions" />
        <Faqs items={loanFaqs} />
        <p className="gp-disclaimer">Interest rates, loan limits and eligibility are indicative and set by each lender. G-TEC Global Campus provides guidance only and is not a lender.</p>
      </section>

      <Consult title="Get help with your education loan" text="Share your admission details and we’ll help you compare lenders and prepare your loan file." cta="Talk to a loan advisor" />
    </article>
  )
}

/* ====================================================================
   /accommodation/
   ==================================================================== */
export function AccommodationPage() {
  const [activeSlug, setActiveSlug] = useState(accommodationCountries[0].slug)
  const country = accommodationCountries.find((item) => item.slug === activeSlug)
  const countryTotal = (item) => item.cities.reduce((sum, city) => sum + city.count, 0)
  const grandTotal = accommodationCountries.reduce((sum, item) => sum + countryTotal(item), 0)
  const cityTotal = accommodationCountries.reduce((sum, item) => sum + item.cities.length, 0)
  const maxCity = Math.max(...country.cities.map((city) => city.count))
  // Enquiry popup, pre-filled with the chosen country (and city, if a city card was clicked).
  const [enquiry, setEnquiry] = useState(null)
  const openEnquiry = (city) => setEnquiry({
    destination: country.name,
    message: city
      ? `I'm looking for student accommodation in ${city}, ${country.name}.`
      : `I'm looking for student accommodation in ${country.name}.`,
    title: city ? `Accommodation in ${city}` : `Accommodation in ${country.name}`,
  })

  return (
    <article className="sp-page gp-page">
      <GuideHero
        image={HERO_IMAGES.accommodation}
        eyebrow="Student housing"
        title="Find your home"
        highlight="away from home"
        lead="Safe, verified student accommodation near your university, from halls and private residences to shared flats and homestays."
        stats={[
          [`${grandTotal.toLocaleString('en-IN')}+`, 'properties'],
          [String(cityTotal), 'cities'],
          [String(accommodationCountries.length), 'countries'],
        ]}
      />

      <section className="sp-wrap">
        <SectionHead eyebrow="Browse by destination" title="Accommodation in our main study countries" text="Choose a country to see the cities we cover and how many properties we can offer in each." />

        <div className="gp-country-tabs" role="tablist" aria-label="Countries">
          {accommodationCountries.map((item) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={item.slug === activeSlug}
              className={item.slug === activeSlug ? 'is-active' : undefined}
              onClick={() => setActiveSlug(item.slug)}
            >
              <img className="gp-flag" src={flagUrl(item.flag)} alt="" width="22" height="16" />
              <b>{item.name}</b>
              <small>{countryTotal(item).toLocaleString('en-IN')}</small>
            </button>
          ))}
        </div>

        <div className="gp-acc-panel" role="tabpanel" aria-label={`${country.name} accommodation`}>
          <div className="gp-acc-cover">
            <ImageWithFallback src={country.image} alt={country.name} loading="lazy" />
            <div>
              <img className="gp-acc-flag" src={flagUrl(country.flag, 80)} alt="" width="44" height="32" />
              <h3>{country.name}</h3>
              <p><strong>{countryTotal(country).toLocaleString('en-IN')}</strong> properties in <strong>{country.cities.length}</strong> cities</p>
              <button type="button" className="sp-btn sp-btn-light" onClick={() => openEnquiry()}>Enquire about {country.name} <ArrowRight aria-hidden="true" /></button>
            </div>
          </div>
          <ul className="gp-city-grid">
            {country.cities.map((city) => (
              <li key={city.name} className="gp-city">
                <button type="button" className="gp-city-button" onClick={() => openEnquiry(city.name)} aria-label={`Enquire about accommodation in ${city.name}, ${country.name}`}>
                <div className="gp-city-head">
                  <h4><MapPin aria-hidden="true" />{city.name}</h4>
                  <span>from {country.currency}{city.from.toLocaleString('en-IN')}/{country.period}</span>
                </div>
                <p className="gp-city-count"><strong>{city.count.toLocaleString('en-IN')}</strong> accommodations</p>
                <div className="gp-city-bar" aria-hidden="true"><span style={{ width: `${(city.count / maxCity) * 100}%` }} /></div>
                <span className="gp-city-cta" aria-hidden="true">Enquire now <ArrowRight /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="gp-split-band">
        <div className="sp-wrap">
          <SectionHead eyebrow="Room types" title="Find the right fit for your budget" />
          <ul className="gp-card-grid gp-card-grid-4">
            {accommodationTypes.map(([icon, title, text]) => {
              const Icon = ICONS[icon]
              return (
                <li key={title} className="gp-reason-card">
                  <span className="sp-benefit-icon"><Icon aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="sp-wrap">
        <SectionHead eyebrow="How booking works" title="Four steps to your new room" center />
        <ol className="gp-flow">
          {accommodationSteps.map(([title, text], index) => (
            <li key={title}><span>{index + 1}</span><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
      </section>

      <Consult title="Need help finding accommodation?" text="Tell us your university and budget, and we’ll send you a shortlist of verified options." cta="Find my accommodation" />
      <EnquiryPopup
        open={Boolean(enquiry)}
        onClose={() => setEnquiry(null)}
        destination={enquiry?.destination}
        message={enquiry?.message}
        eyebrow="Student accommodation"
        title={enquiry?.title}
        intro="Share your details and our team will help you find safe, verified housing near your university."
      />
    </article>
  )
}
