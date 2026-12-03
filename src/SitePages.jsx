import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpen, CalendarDays, Check, ChevronDown, Compass, FileCheck, Globe, GraduationCap,
  House, MapPin, Phone, Plane, Quote, Search, Sparkles, Wallet,
} from 'lucide-react'
import ImageWithFallback from './ImageWithFallback.jsx'
import { countries, serviceImages, serviceJourneySteps, services } from './siteData.jsx'
import { countryDetails, countryDisplayName, countryRegions } from './content/countryDetails.js'
import { company, offices, serviceDetails, testimonials } from './content/siteContent.js'
import './SitePages.css'

const imageUrl = (src) => (src.startsWith('http') ? src : `https://gtecglobalcampus.com/wp-content/uploads/${src}`)
const countryName = (slug, fallback) => countryDisplayName[slug] || fallback

// Background photos for the Services and Countries page banners.
const HERO_IMAGES = {
  services: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1920&q=80',
  countries: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1920&q=80',
  about: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80',
}

/* Shared "Connect with Global Campus" band used at the bottom of the live pages. */
function ConnectBand() {
  return (
    <section className="sp-connect">
      <div>
        <p className="sp-eyebrow sp-eyebrow-light">Connect with Global Campus</p>
        <h2>Secure Your Career with Us</h2>
      </div>
      <Link className="sp-btn sp-btn-light" to="/contact/">Contact Us <ArrowRight aria-hidden="true" /></Link>
    </section>
  )
}

/* ====================================================================
   /services/
   ==================================================================== */
const benefits = [
  [GraduationCap, 'World-ranked education', 'Learn at universities known for research, modern teaching and degrees that employers recognise around the world.'],
  [House, 'Stronger career prospects', 'International experience, internships and post-study work routes help your CV stand out at home and abroad.'],
  [Globe, 'A global network', 'Classmates, professors and alumni from dozens of countries become friends, collaborators and future contacts.'],
  [BookOpen, 'Language and culture', 'Living in another country builds fluency, cultural awareness and the confidence to work in diverse teams.'],
  [Sparkles, 'Personal growth', 'Managing your own budget, schedule and daily life makes you independent, adaptable and resilient.'],
  [Plane, 'Post-study work options', 'Many destinations let graduates stay on and work, giving you real international experience after your degree.'],
]

export function ServicesHub() {
  return (
    <article className="sp-page">
      <header className="sp-hero sp-hero-services sp-hero-photo">
        <ImageWithFallback className="sp-hero-bg" src={HERO_IMAGES.services} alt="" />
        <div className="sp-hero-inner">
          <p className="sp-eyebrow sp-eyebrow-light">Your study abroad journey</p>
          <h1>Six steps to <span>your future</span></h1>
          <p className="sp-hero-lead">Clear, connected support from your first counselling session through applications, visa preparation and travel.</p>
          <div className="sp-hero-stats">
            <span><strong>06</strong> guided steps</span>
            <span><strong>30+</strong> countries</span>
            <span><strong>100+</strong> universities</span>
          </div>
        </div>
      </header>

      <section className="sp-wrap">
        <div className="sp-section-head">
          <p className="sp-eyebrow">Your journey, step by step</p>
          <h2>From your first question to your flight</h2>
        </div>
        <ol className="sp-service-grid">
          {serviceJourneySteps.map((step, index) => (
            <li key={step.slug}>
              <Link className="sp-service-card" to={`/service/${step.slug}/`}>
                <span className="sp-service-media">
                  <ImageWithFallback src={serviceImages[step.imageIndex]} alt="" loading="lazy" />
                </span>
                <span className="sp-service-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="sp-service-body">
                  <h3>{step.name}</h3>
                  <p>{step.description}</p>
                  <span className="sp-link">Know More <ArrowRight aria-hidden="true" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="sp-journey-finish">
          <span className="sp-journey-finish-number">07</span>
          <div>
            <p className="sp-eyebrow">Final step</p>
            <h3>Fly</h3>
            <p>Start your international study journey with confidence.</p>
          </div>
          <Link className="sp-btn sp-btn-light" to="/contact/">Start your journey <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="sp-wrap sp-benefits">
        <div className="sp-benefits-copy">
          <p className="sp-eyebrow">Your Benefit</p>
          <h2>Why Choose Our Consulting Services</h2>
          <p>Choosing G-TEC Global Campus means guidance tailored to your goals. We help you compare courses and destinations, prepare applications and documents, plan visa and travel steps, and get ready for life after arrival, so you move through every stage with clarity and confidence.</p>
        </div>
        <ul className="sp-benefit-grid">
          {benefits.map(([Icon, title, text]) => (
            <li key={title}>
              <span className="sp-benefit-icon"><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="sp-wrap">
        <div className="sp-consult">
          <div>
            <p className="sp-eyebrow sp-eyebrow-light">Let’s Talk</p>
            <h2>Free Consultation</h2>
            <p>Share your goals with our team and get clear guidance on the next step in your study abroad journey.</p>
          </div>
          <Link className="sp-btn sp-btn-light" to="/contact/">Request a consultation <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

    </article>
  )
}

/* ====================================================================
   /service/<slug>/
   ==================================================================== */
const SERVICE_JOURNEY_ALIASES = {
  'profile-verification': 0,
  'predeparture-guidance': 5,
  'post-landing-services': 5,
}

export function ServiceDetail({ slug }) {
  const foundIndex = services.findIndex((item) => item[1] === slug)
  const index = Math.max(0, foundIndex)
  const [legacyTitle, serviceSlug] = services[index]
  const configuredJourneyIndex = serviceJourneySteps.findIndex((step) => step.slug === serviceSlug)
  const journeyIndex = configuredJourneyIndex >= 0
    ? configuredJourneyIndex
    : SERVICE_JOURNEY_ALIASES[serviceSlug] ?? 0
  const journeyStep = serviceJourneySteps[journeyIndex]
  const title = configuredJourneyIndex >= 0 ? journeyStep.name : legacyTitle
  const imageIndex = configuredJourneyIndex >= 0 ? journeyStep.imageIndex : index
  const detail = serviceDetails[serviceSlug]
  const nextStep = serviceJourneySteps[journeyIndex + 1]

  return (
    <article className="sp-page">
      <header className="sp-hero sp-hero-image">
        <ImageWithFallback className="sp-hero-bg" src={serviceImages[imageIndex]} alt="" />
        <div className="sp-hero-inner">
          <nav className="sp-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/services/">Services</Link></nav>
          <p className="sp-eyebrow sp-eyebrow-light">Journey step {String(journeyIndex + 1).padStart(2, '0')} of 06</p>
          <h1>{title}</h1>
        </div>
      </header>

      <nav className="sp-journey-nav" aria-label="Study abroad journey">
        <ol>
          {serviceJourneySteps.map((step, stepIndex) => (
            <li className={stepIndex === journeyIndex ? 'is-active' : undefined} key={step.slug}>
              {stepIndex === journeyIndex ? (
                <span aria-current="step">
                  <span className="sp-journey-nav-number">{String(stepIndex + 1).padStart(2, '0')}</span>
                  <span>{step.shortName}</span>
                </span>
              ) : (
                <Link to={`/service/${step.slug}/`} aria-label={`Step ${stepIndex + 1}: ${step.name}`}>
                  <span className="sp-journey-nav-number">{String(stepIndex + 1).padStart(2, '0')}</span>
                  <span>{step.shortName}</span>
                </Link>
              )}
            </li>
          ))}
          <li className="sp-journey-nav-fly">
            <Link to="/contact/">
              <span className="sp-journey-nav-number">07</span>
              <span>Fly</span>
            </Link>
          </li>
        </ol>
      </nav>

      <div className="sp-wrap sp-detail-layout">
        <div className="sp-detail-main">
          {detail.intro.map((paragraph, i) => <p key={i} className={i === 0 ? 'sp-lead' : undefined}>{paragraph}</p>)}
          <h2>What’s included</h2>
          <ul className="sp-check-grid">
            {detail.points.map((point) => <li key={point}><Check aria-hidden="true" />{point}</li>)}
          </ul>
          <Link className="sp-next" to={nextStep ? `/service/${nextStep.slug}/` : '/contact/'}>
            <span>{nextStep ? `Next step · ${String(journeyIndex + 2).padStart(2, '0')}` : 'Step 07 · Fly'}</span>
            <strong>{nextStep ? nextStep.name : 'Ready for take-off?'}</strong>
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <aside className="sp-sidebar">
          <div className="sp-side-card sp-side-help">
            <h3>Need assistance?</h3>
            <p>Our team is ready to provide the information and support you need.</p>
            <Link className="sp-btn sp-btn-light" to="/contact/">Contact Us</Link>
            <a className="sp-side-phone" href={`tel:${company.phone.replace(/\s/g, '')}`}><Phone aria-hidden="true" />{company.phone}</a>
          </div>
        </aside>
      </div>
    </article>
  )
}

/* ====================================================================
   /our-countries/
   ==================================================================== */
export function CountriesHub() {
  const [region, setRegion] = useState('All')
  const [query, setQuery] = useState('')
  const list = useMemo(() => countries.filter(([name, slug]) => {
    const detail = countryDetails[slug]
    const matchesRegion = region === 'All' || detail?.region === region
    const matchesQuery = countryName(slug, name).toLowerCase().includes(query.trim().toLowerCase())
    return matchesRegion && matchesQuery
  }), [region, query])

  return (
    <article className="sp-page">
      <header className="sp-hero sp-hero-countries sp-hero-photo">
        <ImageWithFallback className="sp-hero-bg" src={HERO_IMAGES.countries} alt="" />
        <div className="sp-hero-inner">
          <p className="sp-eyebrow sp-eyebrow-light">Study Destinations</p>
          <h1>Choose Your Study <span>Destination</span></h1>
          <p className="sp-hero-lead">Explore {countries.length} study destinations: intakes, costs, popular courses, work rights and quick facts for each country.</p>
          <label className="sp-search">
            <Search aria-hidden="true" />
            <input type="search" placeholder="Search a country…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search countries" />
          </label>
        </div>
      </header>

      <section className="sp-wrap">
        <div className="sp-filter" role="group" aria-label="Filter by region">
          {countryRegions.map((name) => (
            <button key={name} type="button" className={region === name ? 'is-active' : undefined} aria-pressed={region === name} onClick={() => setRegion(name)}>{name}</button>
          ))}
          <span className="sp-filter-count">{list.length} {list.length === 1 ? 'country' : 'countries'}</span>
        </div>

        <ul className="sp-country-grid">
          {list.map(([name, slug, image, summary]) => {
            const detail = countryDetails[slug]
            return (
              <li key={slug}>
                <Link className="sp-country-card" to={`/country/${slug}/`}>
                  <span className="sp-country-media">
                    <ImageWithFallback src={imageUrl(image)} alt="" loading="lazy" />
                    <span className="sp-country-region">{detail?.region}</span>
                    <h3>{countryName(slug, name)}</h3>
                  </span>
                  <span className="sp-country-body">
                    <p>{summary}</p>
                    <span className="sp-link">Read More <ArrowRight aria-hidden="true" /></span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        {list.length === 0 && <p className="sp-empty">No countries match your search.</p>}
      </section>

      <ConnectBand />
    </article>
  )
}

/* ====================================================================
   /country/<slug>/
   ==================================================================== */
export function CountryDetail({ slug }) {
  const country = countries.find((item) => item[1] === slug) || countries[0]
  const [rawName, countrySlug, image] = country
  const name = countryName(countrySlug, rawName)
  const detail = countryDetails[countrySlug]
  const keyFacts = detail.facts.filter(([label]) => /capital|currency|work|post-study|intake/i.test(label)).slice(0, 4)
  const more = countries.filter(([, itemSlug]) => itemSlug !== countrySlug).slice(0, 6)
  const sections = [
    ['why', 'Why Study'],
    detail.courses.length ? ['courses', 'Courses'] : null,
    ['intakes', 'Intakes'],
    ['costs', 'Costs'],
    detail.faqs.length ? ['faqs', 'FAQs'] : null,
    ['facts', 'Quick Facts'],
  ].filter(Boolean)

  return (
    <article className="sp-page">
      <header className="sp-hero sp-hero-image sp-hero-country">
        <ImageWithFallback className="sp-hero-bg" src={imageUrl(image)} alt="" />
        <div className="sp-hero-inner">
          <nav className="sp-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/our-countries/">Study Destinations</Link></nav>
          <p className="sp-eyebrow sp-eyebrow-light"><MapPin aria-hidden="true" /> {detail.region}</p>
          <h1>Study in {name}</h1>
          <p className="sp-hero-lead">{detail.intro}</p>
          {keyFacts.length > 0 && (
            <dl className="sp-key-facts">
              {keyFacts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          )}
        </div>
      </header>

      <nav className="sp-subnav" aria-label={`${name} sections`}>
        {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <div className="sp-wrap sp-detail-layout">
        <div className="sp-detail-main">
          <section id="why" className="sp-block">
            <h2><Sparkles aria-hidden="true" /> Why Study in {name}?</h2>
            <ul className="sp-check-grid">{detail.why.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>
          </section>

          {detail.courses.length > 0 && (
            <section id="courses" className="sp-block">
              <h2><BookOpen aria-hidden="true" /> Popular Study Abroad Courses</h2>
              <ul className="sp-pills">{detail.courses.map((course) => <li key={course}>{course}</li>)}</ul>
            </section>
          )}

          <section id="intakes" className="sp-block">
            <h2><CalendarDays aria-hidden="true" /> Intakes in {name}</h2>
            <ol className="sp-intakes">
              {detail.intakes.map(([label, text], i) => (
                <li key={label}><span className="sp-intake-dot">{i + 1}</span><strong>{label}</strong>{text && <span>{text}</span>}</li>
              ))}
            </ol>
            {detail.intakeNote && <p className="sp-note">{detail.intakeNote}</p>}
          </section>

          <section id="costs" className="sp-block">
            <h2><Wallet aria-hidden="true" /> Cost of Education</h2>
            <ul className="sp-costs">
              {detail.costs.map(([label, amount]) => <li key={label}><span>{label}</span><strong>{amount}</strong></li>)}
            </ul>
            {detail.costNote && <p className="sp-note">{detail.costNote}</p>}
          </section>

          {detail.faqs.length > 0 && (
            <section id="faqs" className="sp-block">
              <h2><GraduationCap aria-hidden="true" /> FAQs</h2>
              <div className="sp-faqs">
                {detail.faqs.map(([question, answer], i) => (
                  <details key={question} open={i === 0}>
                    <summary>{question}<ChevronDown aria-hidden="true" /></summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="sp-sidebar">
          <div id="facts" className="sp-side-card sp-facts">
            <h3><Globe aria-hidden="true" /> Quick Facts</h3>
            <dl>{detail.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </div>
          <div className="sp-side-card sp-side-help">
            <h3>Need Help? We Are Here To Help You</h3>
            <p>Talk to our counsellors about courses, universities, costs and visas for {name}.</p>
            <Link className="sp-btn sp-btn-light" to="/contact/">Contact Us</Link>
          </div>
          <div className="sp-side-card">
            <h3>More Countries</h3>
            <ul className="sp-side-list">
              {more.map(([itemName, itemSlug]) => <li key={itemSlug}><Link to={`/country/${itemSlug}/`}>{countryName(itemSlug, itemName)}<ArrowRight aria-hidden="true" /></Link></li>)}
            </ul>
          </div>
        </aside>
      </div>

      <ConnectBand />
    </article>
  )
}

/* ====================================================================
   Article body (blog posts and /visa/ news updates)
   ==================================================================== */
/* "Label: explanation" list items get a bold label. */
function ListItemText({ text }) {
  const match = text.match(/^([^:]{3,70}):\s+(.+)$/)
  if (!match) return text
  return <><strong>{match[1]}:</strong> {match[2]}</>
}

/*
  A section's lines are either all strings (older posts: a list is guessed from short lines)
  or a mix of strings (paragraphs) and arrays (bullet lists), rendered exactly as given.
*/
export function ArticleBody({ sections, links }) {
  return (
    <div className="sp-article">
      {sections.map(([heading, lines], i) => {
        const structured = lines.some(Array.isArray)
        const listLike = !structured && lines.length > 2 && lines.every((line) => line.length < 90)
        return (
          <section key={i}>
            {heading && <h2>{heading}</h2>}
            {structured ? (
              lines.map((block, j) => (Array.isArray(block) ? (
                <ul key={j} className={`sp-article-list${block.every((item) => item.length < 60) ? ' sp-article-list-compact' : ''}`}>
                  {block.map((item) => <li key={item}><Check aria-hidden="true" /><span><ListItemText text={item} /></span></li>)}
                </ul>
              ) : (
                <p key={j} className={i === 0 && !heading && j === 0 ? 'sp-lead' : undefined}>{block}</p>
              )))
            ) : listLike ? (
              <ul className="sp-check-grid sp-check-grid-single">{lines.map((line) => <li key={line}><Check aria-hidden="true" />{line}</li>)}</ul>
            ) : (
              lines.map((line, j) => <p key={j} className={i === 0 && !heading && j === 0 ? 'sp-lead' : undefined}>{line}</p>)
            )}
          </section>
        )
      })}
      {links && (
        <ul className="sp-article-links">
          {links.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{label} <ArrowRight aria-hidden="true" /></a></li>)}
        </ul>
      )}
    </div>
  )
}

/* ====================================================================
   /testimonials/<slug>/
   ==================================================================== */
export function TestimonialPage({ slug }) {
  const item = testimonials.find((entry) => entry.slug === slug)
  if (!item) return null
  return (
    <article className="sp-page">
      <header className="sp-hero sp-hero-services sp-hero-short">
        <div className="sp-hero-inner">
          <p className="sp-eyebrow sp-eyebrow-light">Testimonials</p>
          <h1>{item.name}</h1>
        </div>
      </header>
      <div className="sp-wrap sp-testimonial">
        <figure className="sp-quote-card">
          <Quote className="sp-quote-mark" aria-hidden="true" />
          {item.text.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
          <figcaption>
            <span className="sp-avatar" aria-hidden="true">{item.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
            <span><strong>{item.name}</strong><small>{item.date}</small></span>
          </figcaption>
        </figure>
        <aside className="sp-side-card">
          <h3>More stories</h3>
          <ul className="sp-side-list">
            {testimonials.filter((entry) => entry.slug !== slug).map((entry) => (
              <li key={entry.slug}><Link to={`/testimonials/${entry.slug}/`}>{entry.name}<ArrowRight aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </aside>
      </div>
      <ConnectBand />
    </article>
  )
}

/* ====================================================================
   /about/
   ==================================================================== */
const officeCountry = {
  'gc-india': 'India',
  'gc-oman': 'Oman',
  'gc-jeddha': 'Saudi Arabia',
  'gc-bahrain': 'Bahrain',
  'gc-sri-lanka': 'Sri Lanka',
}

const cmdMessage = {
  quote: 'Education is the only path for self-fulfillment and self-realization. It is the only path to freedom and equality. We envision a world with peace and prosperity through educated minds with passion for enhancement of self and society.',
  paragraphs: [
    'As the world becomes increasingly interconnected, the opportunities for personal and academic growth through international education are more significant than ever. At G-TEC Global Campus we believe that studying abroad is not just an educational experience; it’s a life-changing journey that widens horizons and nurtures global citizenship.',
    'Our dedicated team is committed to guiding you through every step of the study abroad process. Our team comprises experienced educational mentors with in-depth knowledge of international education systems, regulations, and opportunities. We understand and prioritize individualized attention and tailor our services to meet the unique needs and preferences of each student and institution.',
    'We hope these resources empower you to take the bold step towards an enriching international experience. We dream in making professionals globally and the innovative programs and positive attitude remains the key factors of our growth. I encourage all students to consider these transformative opportunities, embrace the challenges and adventures that come with studying in a new environment.',
  ],
}

// One entry per office (the offices map also holds a 'gc-jeddah' alias of 'gc-jeddha').
const officeList = Object.keys(officeCountry).filter((slug) => offices[slug]).map((slug) => ({
  slug,
  country: officeCountry[slug],
  address: offices[slug].address,
  query: offices[slug].address.startsWith('G-TEC') ? offices[slug].address : `G-TEC Global Campus, ${offices[slug].address}`,
}))

export function AboutPage() {
  const [activeSlug, setActiveSlug] = useState(officeList[0]?.slug)
  const activeOffice = officeList.find((office) => office.slug === activeSlug) || officeList[0]

  return (
    <article className="sp-page sp-about">
      <header className="sp-hero sp-hero-services sp-hero-photo">
        <ImageWithFallback className="sp-hero-bg" src={HERO_IMAGES.about} alt="" />
        <div className="sp-hero-inner">
          <p className="sp-eyebrow sp-eyebrow-light">About Us</p>
          <h1 className="sp-about-title">Welcome to <span>G-TEC Global Campus</span></h1>
          <p className="sp-hero-lead">{company.mission}</p>
          <div className="sp-hero-stats">
            <span><strong>100+</strong> universities</span>
            <span><strong>30+</strong> countries</span>
            <span><strong>500+</strong> branches</span>
          </div>
        </div>
      </header>

      <section className="sp-about-leaders" aria-labelledby="leadership-title">
        <div className="sp-wrap">
          <div className="sp-section-head">
            <p className="sp-eyebrow">Our Leadership</p>
            <h2 id="leadership-title">The people guiding our vision</h2>
          </div>

          <div className="sp-leader">
            <figure className="sp-leader-photo sp-leader-photo-cmd">
              <div className="sp-leader-photo-cmd-frame">
                <img src="/about/cmd.webp" alt="Mr. Mehroof I Manalody, Chairman & Managing Director" loading="lazy" decoding="async" />
                <figcaption className="sp-leader-sign"><strong>Mr. Mehroof I Manalody</strong><span>Chairman &amp; Managing Director</span></figcaption>
              </div>
            </figure>
            <div className="sp-leader-body">
              <p className="sp-eyebrow"><Quote aria-hidden="true" /> Message from our CMD</p>
              <blockquote className="sp-leader-quote">“{cmdMessage.quote}”</blockquote>
              {cmdMessage.paragraphs.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
            </div>
          </div>

          <div className="sp-leader sp-leader-reverse">
            <figure className="sp-leader-photo sp-leader-photo-cmd">
              <div className="sp-leader-photo-cmd-frame">
                <img src="/about/executive-director.jpg" alt="Dr. Mehna Manalody, Executive Director" loading="lazy" decoding="async" />
                <figcaption className="sp-leader-sign"><strong>Dr. Mehna Manalody</strong><span>Executive Director</span></figcaption>
              </div>
            </figure>
            <div className="sp-leader-body">
              <p className="sp-eyebrow"><Sparkles aria-hidden="true" /> Our Vision</p>
              <blockquote className="sp-leader-quote">“To be a globally recognized leader in international education, empowering students to achieve their ambitions through world-class educational opportunities and shaping a future without borders.”</blockquote>
            </div>
          </div>
        </div>
      </section>

      <section className="sp-wrap sp-about-intro">
        <div className="sp-about-intro-copy">
          <p className="sp-eyebrow">Who We Are</p>
          <h2>Your Global Education Journey Starts Here</h2>
          <p className="sp-lead">Studying abroad is a life-changing journey that widens horizons and nurtures global citizenship.</p>
          <p>G-TEC Global Campus provides experienced, individualized guidance at every stage of the study abroad process. Our team understands international education systems, university requirements, visa regulations and destination options, and we tailor our support to the goals and needs of each student.</p>
          <p>From career counselling and university admissions to visa processing and post-arrival assistance, we guide students towards universities across more than 30 countries.</p>
          <div className="sp-about-map">
            <iframe
              key={activeOffice.slug}
              title={`Map: G-TEC Global Campus ${activeOffice.country}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(activeOffice.query)}&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
        <aside className="sp-about-presence">
          <h3><Globe aria-hidden="true" /> Global Presence</h3>
          <p>Offices across five countries, ready to guide you in person.</p>
          <ul>
            {officeList.map((office) => (
              <li key={office.slug}>
                <button
                  type="button"
                  className={office.slug === activeOffice.slug ? 'is-active' : undefined}
                  aria-pressed={office.slug === activeOffice.slug}
                  onClick={() => setActiveSlug(office.slug)}
                >
                  <MapPin aria-hidden="true" />
                  <span><strong>{office.country}</strong><small>{office.address}</small></span>
                  <ArrowRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="sp-wrap">
        <div className="sp-consult">
          <div>
            <p className="sp-eyebrow sp-eyebrow-light">Let’s Talk</p>
            <h2>Start your journey with us</h2>
            <p>Share your goals with our team and get clear guidance on the next step in your study abroad journey.</p>
          </div>
          <Link className="sp-btn sp-btn-light" to="/contact/">Get free guidance <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
    </article>
  )
}
