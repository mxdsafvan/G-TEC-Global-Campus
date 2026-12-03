import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, ChevronDown, FileCheckCorner, GraduationCap, Headphones, MapPin, MessageCircle, Phone, Mail, UserRound, X } from 'lucide-react'
import { countries } from './siteData.jsx'
import { isSupabaseConfigured, supabase } from './lib/supabase.js'
import { startSmoothScroll, stopSmoothScroll } from './lib/smoothScroll.js'
import './EnquiryForm.css'

const countryNames = countries.map(([name]) => name)
const qualifications = ['12th Pass', "Bachelor's Degree", "Master's Degree", 'Any Diploma', 'Post Graduation Diploma']

// Enquiry popup. On the home page it opens at the Fly step; other pages (e.g. Accommodation)
// open it with a destination / message already filled in.
export default function EnquiryPopup({
  open,
  onClose,
  destination = '',
  message = '',
  title = 'Speak with a counsellor',
  intro = 'Leave your details and our team will call to discuss your course and destination options.',
}) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState(null)
  const firstFieldRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    stopSmoothScroll()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), 250)
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      startSmoothScroll()
    }
  }, [open, onClose])

  if (!open) return null

  async function handleSubmit(event) {
    event.preventDefault()
    if (!supabase) {
      setStatus({ type: 'error', text: 'Online submissions are not connected yet. Please call or email us.' })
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
      setStatus({ type: 'success', text: 'Thanks — a G-TEC counsellor will be in touch shortly.' })
      window.setTimeout(onClose, 2200)
    } catch (error) {
      console.error('Unable to submit enquiry:', error)
      setStatus({ type: 'error', text: 'We could not submit your details. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Rendered straight into <body> so no page wrapper (transform / overflow) can hide or clip it.
  return createPortal(
    <div
      className="fly-popup-backdrop"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
      data-lenis-prevent
    >
      <div className="fly-popup" role="dialog" aria-modal="true" aria-labelledby="fly-popup-title">
        <svg className="fly-popup-wave" viewBox="0 0 230 150" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="fly-wave-light" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3cb8f8" />
              <stop offset="1" stopColor="#0e9cf2" />
            </linearGradient>
            <linearGradient id="fly-wave-dark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1a7fe0" />
              <stop offset="1" stopColor="#0a5fcc" />
            </linearGradient>
          </defs>
          <path d="M0 0 C70 2 100 34 132 70 C160 102 196 124 230 132 L230 0 Z" fill="url(#fly-wave-light)" />
          <path d="M34 0 C96 4 122 30 150 58 C176 84 204 98 230 102 L230 0 Z" fill="url(#fly-wave-dark)" />
        </svg>
        <button type="button" className="fly-popup-close" onClick={onClose} aria-label="Close">
          <X aria-hidden="true" />
        </button>
        <aside className="fly-popup-art">
          <img className="fly-popup-logo" src="/media/logo/logo-header.png" alt="G-TEC Global Campus Study Abroad" />
          <img className="fly-popup-plane" src="/popup-plane.webp" alt="" />
          <div className="fly-popup-art-copy">
            <h2>Ready to<br />Study <span>Abroad?</span></h2>
            <p>Tell us what you want to study. We’ll help with courses, universities and applications.</p>
          </div>
          <img className="fly-popup-journey" src="/popup-landmarks.webp" alt="" />
          <svg className="fly-popup-swoosh" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="fly-swoosh" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#0a6fd8" />
                <stop offset="1" stopColor="#18a6f6" />
              </linearGradient>
            </defs>
            <path d="M0 4 C46 46 140 70 300 80 L0 80 Z" fill="#b9e3fd" />
            <path d="M0 20 C50 56 140 74 300 80 L0 80 Z" fill="url(#fly-swoosh)" />
          </svg>
          <div className="fly-popup-benefits" aria-label="Our support">
            <div><Headphones aria-hidden="true" /><strong>Free<br />Counselling</strong></div>
            <div><GraduationCap aria-hidden="true" /><strong>University<br />Shortlisting</strong></div>
            <div><FileCheckCorner aria-hidden="true" /><strong>Application<br />Support</strong></div>
          </div>
        </aside>

        <section className="fly-popup-panel">
          <h2 id="fly-popup-title">{title}</h2>
          <p className="fly-popup-intro">{intro}</p>

          {status && (
            <p className={`fly-popup-status is-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.text}</p>
          )}

          {/* key: remount with fresh defaults each time a different destination/message is passed in */}
          <form className="fly-popup-form" onSubmit={handleSubmit} key={`${destination}|${message}`}>
            <label className="fly-popup-field">
              <UserRound aria-hidden="true" />
              <input ref={firstFieldRef} name="name" aria-label="Full name" placeholder="Full name *" minLength={2} maxLength={120} required />
            </label>
            <label className="fly-popup-field">
              <Phone aria-hidden="true" />
              <input name="phone" type="tel" aria-label="Phone" placeholder="Phone *" minLength={5} maxLength={40} required />
            </label>
            <label className="fly-popup-field">
              <Mail aria-hidden="true" />
              <input name="email" type="email" aria-label="Email address" placeholder="Email address (optional)" maxLength={254} />
            </label>
            <label className="fly-popup-field">
              <GraduationCap aria-hidden="true" />
              <select name="qualification" aria-label="Highest qualification" defaultValue="">
              <option value="" disabled>Highest qualification</option>
                {qualifications.map((item) => <option key={item}>{item}</option>)}
              </select>
              <ChevronDown className="fly-popup-chevron" aria-hidden="true" />
            </label>
            <label className="fly-popup-field is-wide">
              <MapPin aria-hidden="true" />
              <select name="destination" aria-label="Preferred study destination" defaultValue={destination}>
                <option value="" disabled>Preferred destination</option>
                {destination && !countryNames.includes(destination) && <option>{destination}</option>}
                {countryNames.map((name) => <option key={name}>{name}</option>)}
              </select>
              <ChevronDown className="fly-popup-chevron" aria-hidden="true" />
            </label>
            <label className="fly-popup-field fly-popup-message is-wide">
              <MessageCircle aria-hidden="true" />
              <textarea name="message" rows="3" aria-label="Study plans or questions" maxLength={5000} placeholder="What course are you interested in? (optional)" defaultValue={message} />
            </label>
            <button type="submit" className="fly-popup-submit is-wide" disabled={!isSupabaseConfigured || isSubmitting}>
              {isSubmitting ? 'Sending request...' : 'Get free counselling'}
              <ArrowRight aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </div>,
    document.body,
  )
}
