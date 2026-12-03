import { useState } from 'react'
import {
  ArrowRight, CircleCheck, GraduationCap, Headset, Mail, MapPin, MessageCircle, Navigation, Phone, Send,
} from 'lucide-react'
import { countries } from './siteData.jsx'
import { company, offices } from './content/siteContent.js'
import { isSupabaseConfigured, supabase } from './lib/supabase.js'
import './ContactPage.css'

const qualifications = ['12th Pass', "Bachelor's Degree", "Master's Degree", 'Any Diploma', 'Post Graduation Diploma']

// Office cards: [country, flag code (flagcdn.com), office key, prefix "G-TEC Global Campus" to the address?]
const OFFICE_LIST = [
  ['India', 'in', 'gc-india', true, 'Head office'],
  ['Oman', 'om', 'gc-oman', true],
  ['Bahrain', 'bh', 'gc-bahrain', true],
  ['Saudi Arabia · Jeddah', 'sa', 'gc-jeddha', false],
  ['Sri Lanka', 'lk', 'gc-sri-lanka', true],
]

const NEXT_STEPS = [
  [Headset, 'We call you back', 'A counsellor reaches out to understand your goals and plans.'],
  [GraduationCap, 'Free profile review', 'We shortlist countries, universities and courses that fit your profile and budget.'],
  [CircleCheck, 'Apply with confidence', 'From documents to visa and accommodation, we guide every step until you fly.'],
]

const telHref = (phone) => `tel:${phone.replace(/\s/g, '')}`
const mapsHref = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!supabase) {
      setStatus({ type: 'error', text: 'Online submissions are not connected yet. Please call or email us using the details shown.' })
      return
    }
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (key) => String(data.get(key) ?? '').trim()

    setIsSubmitting(true)
    setStatus(null)
    try {
      const { error } = await supabase.from('contact_submissions').insert({
        name: value('name'),
        email: value('email') || null,
        phone: value('phone'),
        qualification: value('qualification') || null,
        destination: value('destination') || null,
        message: value('message') || null,
      })
      if (error) throw error
      form.reset()
      try { window.localStorage.setItem('gc-enquiry-submitted', '1') } catch { /* storage unavailable */ }
      setStatus({ type: 'success', text: 'Thank you! Your request has been submitted. Our counsellor will contact you shortly.' })
    } catch (error) {
      console.error('Unable to submit contact form:', error)
      setStatus({ type: 'error', text: 'We could not submit your request. Please try again or contact us directly.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <article className="cp-page">
      <section className="cp-hero">
        <div className="cp-hero-inner">
          <p className="cp-eyebrow"><MessageCircle aria-hidden="true" /> Contact us</p>
          <h1>Let's plan your <span>study abroad</span> journey</h1>
          <p className="cp-hero-lead">Talk to an experienced counsellor for free. Ask about countries, universities, costs, visas or accommodation. We're happy to help.</p>
          <div className="cp-quick">
            <a className="cp-quick-item" href={telHref(company.phone)}>
              <span className="cp-quick-icon"><Phone aria-hidden="true" /></span>
              <span><small>Call us</small><b>{offices['gc-india'].phone}</b></span>
            </a>
            <a className="cp-quick-item" href={`mailto:${company.email}`}>
              <span className="cp-quick-icon"><Mail aria-hidden="true" /></span>
              <span><small>Email us</small><b>{company.email}</b></span>
            </a>
            <a className="cp-quick-item" href="#cp-offices">
              <span className="cp-quick-icon"><MapPin aria-hidden="true" /></span>
              <span><small>Visit us</small><b>{OFFICE_LIST.length} offices worldwide</b></span>
            </a>
          </div>
        </div>
      </section>

      <div className="cp-main">
        <section className="cp-offices" id="cp-offices" aria-labelledby="cp-offices-title">
          <p className="cp-section-eyebrow">Our offices</p>
          <h2 id="cp-offices-title">Find a G-TEC Global Campus near you</h2>
          <ul className="cp-office-grid">
            {OFFICE_LIST.map(([country, flag, key, prefix, tag]) => {
              const office = offices[key]
              const address = prefix ? `G-TEC Global Campus, ${office.address}` : office.address
              return (
                <li className="cp-office" key={key}>
                  <div className="cp-office-head">
                    <img src={`https://flagcdn.com/w80/${flag}.png`} alt="" width="36" height="26" loading="lazy" />
                    <h3>{country}</h3>
                    {tag && <span className="cp-office-tag">{tag}</span>}
                  </div>
                  <p className="cp-office-address"><MapPin aria-hidden="true" />{address}</p>
                  <div className="cp-office-actions">
                    <a className="cp-office-call" href={telHref(office.phone)}><Phone aria-hidden="true" />{office.phone}</a>
                    <a className="cp-office-map" href={mapsHref(address)} target="_blank" rel="noreferrer">
                      <Navigation aria-hidden="true" />Directions
                    </a>
                  </div>
                </li>
              )
            })}
            <li className="cp-office cp-office-online">
              <div className="cp-office-head">
                <span className="cp-office-online-icon"><Mail aria-hidden="true" /></span>
                <h3>Email & social</h3>
              </div>
              <a className="cp-office-email" href={`mailto:${company.email}`}>{company.email}</a>
              <div className="cp-socials">
                {company.social.map(([label, href]) => (
                  <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a>
                ))}
              </div>
            </li>
          </ul>
        </section>

        <aside className="cp-form-wrap">
          <form className="cp-form" onSubmit={handleSubmit}>
            <div className="cp-form-head">
              <span className="cp-form-badge">Free counselling</span>
              <h2>We're here to help</h2>
              <p>Fill in your details and a counsellor will get back to you soon.</p>
            </div>

            {!isSupabaseConfigured && (
              <p className="cp-status is-error" role="status">Online submissions are not connected yet. Please call or email us using the details shown.</p>
            )}
            {status && (
              <p className={`cp-status is-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.text}</p>
            )}

            <div className="cp-fields">
              <label className="cp-field">
                <span>Full name *</span>
                <input name="name" placeholder="Your name" minLength={2} maxLength={120} required autoComplete="name" />
              </label>
              <label className="cp-field">
                <span>Phone *</span>
                <input name="phone" type="tel" placeholder="+91 98765 43210" minLength={5} maxLength={40} required autoComplete="tel" />
              </label>
              <label className="cp-field is-wide">
                <span>Email</span>
                <input name="email" type="email" placeholder="you@example.com" maxLength={254} autoComplete="email" />
              </label>
              <label className="cp-field">
                <span>Current qualification</span>
                <select name="qualification" defaultValue="">
                  <option value="" disabled>Select</option>
                  {qualifications.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="cp-field">
                <span>Preferred destination</span>
                <select name="destination" defaultValue="">
                  <option value="" disabled>Select</option>
                  {countries.map(([name]) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <label className="cp-field is-wide">
                <span>Message</span>
                <textarea name="message" rows="4" maxLength={5000} placeholder="Tell us what you'd like to study, when, and any questions you have." />
              </label>
            </div>

            <button type="submit" className="cp-submit" disabled={!isSupabaseConfigured || isSubmitting}>
              {isSubmitting ? 'Submitting...' : <>Send my enquiry <Send aria-hidden="true" /></>}
            </button>
            <p className="cp-form-note">We respect your privacy. Your details are only used to contact you about your studies.</p>
          </form>
        </aside>
      </div>

      <section className="cp-next" aria-labelledby="cp-next-title">
        <div className="cp-next-inner">
          <p className="cp-section-eyebrow">What happens next</p>
          <h2 id="cp-next-title">From first call to boarding pass</h2>
          <ol className="cp-next-steps">
            {NEXT_STEPS.map(([Icon, title, text], index) => (
              <li key={title}>
                <span className="cp-next-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="cp-next-icon"><Icon aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <a className="cp-next-cta" href={telHref(company.phone)}>
            Prefer to talk now? Call {offices['gc-india'].phone} <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </section>
    </article>
  )
}
