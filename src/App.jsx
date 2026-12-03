import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { SketchJourney } from './SketchJourney.jsx'
import { ArrowRight } from 'lucide-react'
import { countries, serviceImages, serviceJourneySteps as serviceRoadmapSteps } from './siteData.jsx'
import ImageWithFallback from './ImageWithFallback.jsx'
import StudyAreaScroll from './StudyAreaScroll.jsx'
import { studyAreas } from './studyAreas.js'
import EnquiryPopup from './EnquiryForm.jsx'
import { scrollToPosition } from './lib/smoothScroll.js'
const TestimonialGlobe = lazy(() => import('./TestimonialGlobe.jsx'))
import './App.css'

const Pages = lazy(() => import('./pages.jsx'))

const BASE = 'https://gtecglobalcampus.com'

// Who We Are scene: landmark layers (left to right) and the base point each one grows from
const WHO_LANDMARK_LAYERS = [
  ['pagoda', '16% 82%'],
  ['liberty', '28% 74%'],
  ['bigben', '42% 66%'],
  ['cntower', '58% 64%'],
  ['opera', '72% 66%'],
  ['burj', '86% 80%'],
]
// Logo versions: dark text (header) and white text (dark footer).
const logoOnLight = '/media/logo/logo-header.png'
const logoOnDark = '/media/logo/logo-on-dark.webp'

const universityLogos = [
  ['2026/06', 'University_of_Europe_for_Applied_Sciences_logo.png'],
  ...['middlesex.png', 'regent.png', 'schiller.png', 'de-montforet.png', 'dbu.png', 'bsbi.png', 'avila.png']
    .map((file) => ['2026/04', file]),
  ['2026/04', 'university-of-York.png'],
]

const featuredCountries = countries.slice(0, 8)

// Header item for the current path; detail pages light up their parent section.
const navSectionFor = (pathname) => {
  const first = pathname.split('/').filter(Boolean)[0] || ''
  if (first === '') return 'home'
  if (first === 'about') return 'about'
  if (first === 'services' || first === 'service') return 'services'
  if (first === 'our-countries' || first === 'country') return 'countries'
  if (first === 'universities') return 'universities'
  if (first === 'news' || first === 'visa' || first === 'blogs') return 'guide'
  if (studyGuideLinks.some(([, to]) => to === `/${first}/`)) return 'guide'
  if (first.startsWith('gc-')) return 'findus'
  return ''
}
const studyGuideLinks = [
  ['News', '/news/'],
  ['Blog', '/blogs/'],
  ['Why Study Abroad?', '/why-study-abroad/'],
  ['How Do I Apply?', '/how-to-apply/'],
  ['Education Loan', '/education-loan/'],
  ['Accommodation', '/accommodation/'],
]
const heroCountryColumns = [
  countries.slice(0, 4),
  countries.slice(4, 8),
  countries.slice(8, 12),
]
const featuredCountryFlags = ['🇳🇿', '🇦🇺', '🇬🇧', '🇨🇦', '🇩🇪', '🇺🇸', '🇫🇷', '🇮🇪']
const whoBenefits = [
  'Direct partnership with more than 100+ Universities',
  'Global Presence',
  '100% visa success rate',
  'A division of the most trusted brand G-TEC EDUCATION',
  'Option to explore more than 30+ countries',
]

/* Opening animation: plays once per page load (not when navigating back to Home). */
let heroIntroPlayed = false
const INTRO_TILE_MS = 1100
const INTRO_STAGGER_MS = 75

/* Where each tile starts before it flies into place: scattered around, tilted, enlarged. */
const introStart = (index) => {
  const angle = index * 2.399 // golden angle spreads tiles evenly in every direction
  const distance = 170 + (index % 4) * 55
  return {
    '--intro-x': `${Math.round(Math.cos(angle) * distance)}px`,
    '--intro-y': `${Math.round(Math.sin(angle) * distance)}px`,
    '--intro-r': `${(index % 2 ? 1 : -1) * (14 + ((index * 11) % 26))}deg`,
    '--intro-delay': `${index * INTRO_STAGGER_MS}ms`,
  }
}

function HeroCountryMosaic() {
  const mosaicRef = useRef(null)
  const [intro, setIntro] = useState(() => (
    heroIntroPlayed || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'wait'
  ))

  // Start the fly-in once the photos are ready (or after 0.9s at most), then hand back to normal.
  useEffect(() => {
    if (intro !== 'wait') return undefined
    const mosaic = mosaicRef.current
    let cancelled = false
    let doneTimer = 0
    const images = mosaic ? Array.from(mosaic.querySelectorAll('img')) : []
    const ready = Promise.all(images.map((image) => (image.decode ? image.decode().catch(() => {}) : Promise.resolve())))
    const timeout = new Promise((resolve) => { window.setTimeout(resolve, 900) })
    Promise.race([ready, timeout]).then(() => {
      if (cancelled) return
      setIntro('play')
      doneTimer = window.setTimeout(() => {
        heroIntroPlayed = true
        setIntro('done')
      }, INTRO_TILE_MS + images.length * INTRO_STAGGER_MS + 100)
    })
    return () => {
      cancelled = true
      window.clearTimeout(doneTimer)
    }
  }, [intro])

  // Layout effect: the first position is applied before the browser paints, so nothing jumps on load.
  useLayoutEffect(() => {
    const mosaic = mosaicRef.current
    if (!mosaic || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const grid = mosaic.querySelector('.hero-country-mosaic-grid')
    const tracks = Array.from(mosaic.querySelectorAll('.hero-country-mosaic-track'))
    const pin = mosaic.closest('.hero-pin')
    const clamp = (value) => Math.max(0, Math.min(1, value))
    let frame = 0
    let target = 0
    let current = -1
    let inView = true

    // Where the animation should be for the current scroll position.
    const measure = () => {
      const pinBounds = pin ? pin.getBoundingClientRect() : null
      const travel = pinBounds ? pinBounds.height - window.innerHeight : 0
      if (travel > 1) return clamp(-pinBounds.top / travel)
      const bounds = mosaic.getBoundingClientRect()
      return clamp((window.innerHeight - bounds.top) / (window.innerHeight + bounds.height))
    }

    const render = (progress) => {
      if (grid) {
        grid.style.transform = `perspective(1000px) rotateX(${18 - progress * 15}deg) rotateY(${-24 + progress * 21}deg) rotateZ(${-12 + progress * 7}deg) translateZ(${-150 + progress * 150}px)`
      }
      tracks.forEach((track, index) => {
        const from = index === 1 ? -12 : 2
        const to = index === 1 ? 2 : -12
        track.style.transform = `translate3d(0, ${from + (to - from) * progress}%, 0)`
      })
    }

    // Ease the visible progress toward the scroll target (a "scrub"), so wheel steps
    // and the first scroll after a reload glide instead of jumping.
    const tick = () => {
      frame = 0
      const diff = target - current
      current = Math.abs(diff) < 0.0008 ? target : current + diff * 0.16
      render(current)
      if (current !== target) frame = window.requestAnimationFrame(tick)
    }

    const onScroll = () => {
      if (!inView) return
      target = measure()
      if (!frame && target !== current) frame = window.requestAnimationFrame(tick)
    }

    // Jump straight to the right position (no easing) on first paint and after layout changes.
    const snap = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      target = measure()
      current = target
      render(current)
    }

    const visibility = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) onScroll()
    })
    visibility?.observe(pin || mosaic)

    // Decode every tile up front so the first scroll never waits on image decoding.
    mosaic.querySelectorAll('img').forEach((image) => {
      if (image.decode) image.decode().catch(() => {})
    })

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', snap)
    window.addEventListener('load', snap)
    snap()

    return () => {
      visibility?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', snap)
      window.removeEventListener('load', snap)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className={`hero-country-mosaic${intro === 'done' ? '' : ` is-intro-${intro}`}`} ref={mosaicRef} aria-hidden="true">
      <div className="hero-country-mosaic-grid">
        {heroCountryColumns.map((column, columnIndex) => (
          <div className="hero-country-mosaic-column" key={columnIndex}>
            <div className="hero-country-mosaic-track">
              {column.map(([, slug, image], rowIndex) => (
                <ImageWithFallback
                  className="hero-country-mosaic-tile"
                  style={intro === 'done' ? undefined : introStart(columnIndex * column.length + rowIndex)}
                  key={slug}
                  src={image}
                  alt=""
                  width="360"
                  height="400"
                  loading="eager"
                  decoding="async"
                  fetchPriority={columnIndex === 1 && rowIndex === 0 ? 'high' : 'auto'}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatCounter({ target, suffix = '+' }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    let started = false
    let frame = 0
    const startCount = () => {
      if (started) return
      started = true
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setCount(target)
        return
      }

      const duration = 1400
      const startTime = performance.now()

      const tick = (now) => {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)
        const ease = 1 - Math.pow(1 - progress, 3)
        setCount(Math.round(ease * target))
        if (progress < 1) {
          frame = requestAnimationFrame(tick)
        } else {
          setCount(target)
        }
      }

      frame = requestAnimationFrame(tick)
    }
    if (typeof IntersectionObserver === 'undefined') {
      startCount()
      return () => {
        if (frame) cancelAnimationFrame(frame)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        startCount()
        observer.disconnect()
      }
    }, { threshold: 0 })
    observer.observe(element)

    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [target])

  return (
    <strong ref={ref}>
      {count}{suffix}
    </strong>
  )
}

function ServiceScene({ sceneId, title }) {
  const ref = useRef(null)
  const [nearViewport, setNearViewport] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    if (typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(([entry]) => {
      setNearViewport(entry.isIntersecting)
    }, { rootMargin: '250px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="service-scene-side" ref={ref}>
      {nearViewport ? (
        <SketchJourney id={sceneId} title={title} />
      ) : (
        <div className="service-scene-loading" aria-hidden="true" />
      )}
    </div>
  )
}

/*
  "Start your journey" take-off: the plane leaves the "Ready to fly" circle, rolls forward,
  climbs away off the top-right of the screen drawing a contrail, then the contact page opens.
  Positions are in viewport pixels, so the path starts exactly on the circle wherever it is.
*/
// Airliner seen from above, nose along +x. Used by the service roadmap traveller and the take-off overlay
// so both show the same plane.
const AIRLINER_PATH = 'M18 0C18 -1.7 16.4 -2.6 14 -2.6L4 -2.6-5 -16-8.5 -16-3.5 -2.6-12 -2.6-15.5 -8-18 -8-16.2 -1.6Q-18 -1 -18 0Q-18 1 -16.2 1.6L-18 8-15.5 8-12 2.6-3.5 2.6-8.5 16-5 16 4 2.6 14 2.6C16.4 2.6 18 1.7 18 0Z'
function AirlinerShape() {
  return (
    <>
      <path className="traveller-plane-shadow" transform="translate(1.5 3)" d={AIRLINER_PATH} />
      <ellipse className="traveller-plane-engine" cx="-0.5" cy="-8.2" rx="3.2" ry="1.4" />
      <ellipse className="traveller-plane-engine" cx="-0.5" cy="8.2" rx="3.2" ry="1.4" />
      <path className="traveller-plane" d={AIRLINER_PATH} />
      <path className="traveller-plane-window" d="M14.6 -1.5Q17.2 0 14.6 1.5Q15.4 0 14.6 -1.5Z" />
    </>
  )
}

function TakeoffOverlay({ x, y, onDone }) {
  const pathRef = useRef(null)
  const planeRef = useRef(null)
  const width = window.innerWidth
  const endX = width + 90
  const endY = -90
  const route = `M ${x} ${y} C ${x + 70} ${y - 6}, ${x + (endX - x) * 0.35} ${y - (y - endY) * 0.12}, ${x + (endX - x) * 0.6} ${y - (y - endY) * 0.55} S ${endX - 50} ${endY + 50}, ${endX} ${endY}`

  useEffect(() => {
    const path = pathRef.current
    const plane = planeRef.current
    if (!path || !plane) return undefined
    const total = path.getTotalLength()
    path.style.strokeDasharray = `${total}`
    path.style.strokeDashoffset = `${total}`
    const duration = 1400
    const start = performance.now()
    let frame = 0
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = t * t * (1.25 - 0.25 * t) // slow roll, then accelerate into the climb
      const length = total * eased
      const point = path.getPointAtLength(length)
      const ahead = path.getPointAtLength(Math.min(total, length + 2))
      const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * (180 / Math.PI)
      plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle}) scale(${1.5 + eased * 1.3})`)
      path.style.strokeDashoffset = `${total - length}`
      if (t < 1) frame = requestAnimationFrame(tick)
      else onDone()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [onDone])

  return (
    <div className="takeoff-overlay" aria-hidden="true">
      <svg width="100%" height="100%">
        <path ref={pathRef} className="takeoff-trail" d={route} />
        {[0, 1, 2].map((i) => (
          <circle key={i} className="takeoff-puff" cx={x - 10 - i * 12} cy={y + 8} r={6 + i * 2} style={{ animationDelay: `${i * 0.08}s` }} />
        ))}
        <g ref={planeRef} transform={`translate(${x} ${y}) scale(1.5)`}>
          <AirlinerShape />
        </g>
      </svg>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [findUsOpen, setFindUsOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [activeService, setActiveService] = useState(0)
  const [roadmapComplete, setRoadmapComplete] = useState(false)
  const splitJourneyRef = useRef(null)
  const roadmapProgressRef = useRef(null)
  const roadmapProgressFillRef = useRef(null)
  const serviceSectionRef = useRef(null)
  const roadmapRef = useRef(null)
  const roadmapGhostPathRef = useRef(null)
  const roadmapPathRef = useRef(null)
  const roadmapConnectorsRef = useRef(null)
  const travellerRef = useRef(null)
  const routeLengthsRef = useRef({ total: 0, milestones: [] })
  const countriesSectionRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const navRef = useRef(null)
  const navIndicatorRef = useRef(null)
  const activeNav = navSectionFor(location.pathname)
  const navProps = (key) => (activeNav === key
    ? { className: 'active', 'aria-current': 'page', 'data-nav': key }
    : { 'data-nav': key })

  useLayoutEffect(() => {
    if (location.hash) return
    scrollToPosition(0)
  }, [location.pathname, location.hash])

  // Slide the blue pill under the header item for the current page.
  useLayoutEffect(() => {
    const nav = navRef.current
    const indicator = navIndicatorRef.current
    if (!nav || !indicator) return undefined
    const place = () => {
      const target = nav.querySelector(`[data-nav="${activeNav}"]`)
      if (!target) {
        indicator.style.opacity = '0'
        return
      }
      const navBox = nav.getBoundingClientRect()
      const box = target.getBoundingClientRect()
      indicator.style.opacity = '1'
      indicator.style.width = `${box.width}px`
      indicator.style.height = `${box.height}px`
      indicator.style.transform = `translate(${box.left - navBox.left - nav.clientLeft}px, ${box.top - navBox.top - nav.clientTop}px)`
    }
    place()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place)
    observer?.observe(nav)
    window.addEventListener('resize', place)
    document.fonts?.ready?.then(place)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [activeNav])
  // Close the Find Us / More menus on a tap or click anywhere outside them, or on Escape.
  useEffect(() => {
    if (!findUsOpen && !guideOpen) return undefined
    const closeMenus = () => { setFindUsOpen(false); setGuideOpen(false) }
    const onPointerDown = (event) => {
      if (!event.target.closest?.('.dropdown, .mobile-find-us')) closeMenus()
    }
    const onKey = (event) => { if (event.key === 'Escape') closeMenus() }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [findUsOpen, guideOpen])
  const [takeoff, setTakeoff] = useState(null)
  // Red enquiry popup: opens the first time (per page load) the visitor reaches the "Fly" step on the
  // home page. Once someone has submitted their details it never shows again on that browser.
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const enquiryShownRef = useRef(false)
  const closeEnquiry = useCallback(() => setEnquiryOpen(false), [])
  useEffect(() => {
    if (!roadmapComplete || location.pathname !== '/' || enquiryShownRef.current) return undefined
    let submitted = false
    try { submitted = window.localStorage.getItem('gc-enquiry-submitted') === '1' } catch { /* storage unavailable */ }
    if (submitted) return undefined
    // Short pause so the plane reaches the Fly circle before the popup appears.
    const timer = window.setTimeout(() => {
      enquiryShownRef.current = true
      setEnquiryOpen(true)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [roadmapComplete, location.pathname])
  const finishTakeoff = useCallback(() => {
    navigate('/contact/')
    setTakeoff(null)
  }, [navigate])
  const startJourney = (event) => {
    // Keep normal behaviour for new-tab / modified clicks and for reduced-motion users.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.preventDefault()
    if (takeoff) return
    const node = document.querySelector('.roadmap-finish-node')
    const bounds = (node || event.currentTarget).getBoundingClientRect()
    setTakeoff({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 })
  }

  useEffect(() => {
    const label = location.pathname.split('/').filter(Boolean).join(' - ')
    document.title = label ? `${label.replaceAll('-', ' ')} | G-TEC Global Campus` : 'G-TEC Global Campus'
  }, [location.pathname])

  useEffect(() => {
    const section = serviceSectionRef.current
    const roadmap = roadmapRef.current
    const ghostPath = roadmapGhostPathRef.current
    const routePath = roadmapPathRef.current
    const connectorsPath = roadmapConnectorsRef.current
    const traveller = travellerRef.current
    const indicator = roadmapProgressRef.current
    const progressFill = roadmapProgressFillRef.current
    if (!section || !roadmap || !ghostPath || !routePath || !connectorsPath || !traveller || !indicator || !progressFill) return undefined

    const steps = Array.from(roadmap.querySelectorAll('.journey-step'))
    const finish = roadmap.querySelector('.roadmap-finish')
    const finishNode = finish?.querySelector('.roadmap-finish-node')
    if (!finish || !finishNode || steps.length === 0) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0

    const getPoint = (element, roadmapBounds) => {
      const bounds = element.getBoundingClientRect()
      return {
        x: bounds.left + bounds.width / 2 - roadmapBounds.left,
        y: bounds.top + bounds.height / 2 - roadmapBounds.top,
      }
    }

    const findPathLength = (target, start, end, path) => {
      let closestLength = start
      let closestDistance = Number.POSITIVE_INFINITY
      const sampleStep = Math.max(1, path.getTotalLength() / 2000)
      for (let length = start; length <= end; length += sampleStep) {
        const point = path.getPointAtLength(length)
        const distance = Math.hypot(point.x - target.x, point.y - target.y)
        if (distance < closestDistance) {
          closestDistance = distance
          closestLength = length
        }
      }
      return closestLength
    }

    const buildRoute = () => {
      const roadmapBounds = roadmap.getBoundingClientRect()
      const width = roadmap.clientWidth
      const height = roadmap.scrollHeight
      const points = steps.map((step) => getPoint(step.querySelector('.roadmap-node'), roadmapBounds))
      const finishPoint = getPoint(finishNode, roadmapBounds)
      const routePoints = [{ x: points[0].x, y: 0 }, ...points, finishPoint]
      const pathData = routePoints.reduce((path, point, index) => {
        if (index === 0) return `M ${point.x} ${point.y}`
        const previous = routePoints[index - 1]
        const segmentHeight = point.y - previous.y
        return `${path} C ${previous.x} ${previous.y + segmentHeight * .48}, ${point.x} ${point.y - segmentHeight * .48}, ${point.x} ${point.y}`
      }, '')

      const svg = roadmap.querySelector('.journey-svg')
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      svg.style.width = `${width}px`
      svg.style.height = `${height}px`
      ghostPath.setAttribute('d', pathData)
      svg.querySelector('.journey-road-center').setAttribute('d', pathData)
      routePath.setAttribute('d', pathData)
      const total = routePath.getTotalLength()
      routePath.style.strokeDasharray = `${total}`
      routePath.style.strokeDashoffset = `${total}`

      const connectorData = steps.map((step, index) => {
        const card = step.querySelector('.service-card').getBoundingClientRect()
        const anchorX = step.classList.contains('side-left')
          ? card.right - roadmapBounds.left
          : card.left - roadmapBounds.left
        return `M ${points[index].x} ${points[index].y} L ${anchorX} ${points[index].y}`
      }).join(' ')
      connectorsPath.setAttribute('d', connectorData)

      let cursor = 0
      const milestones = points.map((point) => {
        cursor = findPathLength(point, cursor, total, routePath)
        return cursor
      })
      routeLengthsRef.current = { total, milestones }
    }

    const updateRoute = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const { total, milestones } = routeLengthsRef.current
        if (total <= 0) return

        const roadmapBounds = roadmap.getBoundingClientRect()
        const sectionBounds = section.getBoundingClientRect()
        const visible = sectionBounds.bottom > 0 && sectionBounds.top < window.innerHeight
        indicator.style.opacity = visible ? '1' : '0'
        indicator.style.visibility = visible ? 'visible' : 'hidden'
        // Far from the viewport: nothing on screen to update.
        const margin = window.innerHeight
        if (sectionBounds.bottom < -margin || sectionBounds.top > window.innerHeight + margin) return

        const rawProgress = (window.innerHeight / 2 - roadmapBounds.top) / Math.max(roadmapBounds.height, 1)
        const progress = reducedMotion ? 1 : Math.max(0, Math.min(1, rawProgress))
        const distance = total * progress
        routePath.style.strokeDashoffset = `${total - distance}`
        progressFill.style.transform = window.innerWidth < 768
          ? `scaleX(${progress})`
          : `scaleY(${progress})`

        const point = routePath.getPointAtLength(distance)
        const before = routePath.getPointAtLength(Math.max(0, distance - 2))
        const after = routePath.getPointAtLength(Math.min(total, distance + 2))
        const angle = Math.atan2(after.y - before.y, after.x - before.x) * (180 / Math.PI)
        traveller.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`)

        let reached = milestones.filter((length) => distance >= length).length
        if (reducedMotion) reached = steps.length
        const currentIndex = Math.min(reached, steps.length - 1)
        const finishBounds = finishNode.getBoundingClientRect()
        const finishAtCenter = finishBounds.top + finishBounds.height / 2 <= window.innerHeight / 2
        const complete = reducedMotion || finishAtCenter
        // Read every step position first, then write, to avoid forced reflows.
        const stepCenters = reducedMotion ? [] : steps.map((step) => {
          const bounds = step.getBoundingClientRect()
          return bounds.top + bounds.height / 2
        })
        steps.forEach((step, index) => {
          const passed = complete || index < reached
          const current = !complete && index === currentIndex
          step.classList.toggle('is-passed', passed)
          step.classList.toggle('is-current', current)
          step.classList.toggle('is-upcoming', !passed && !current)
          if (current) step.setAttribute('aria-current', 'step')
          else step.removeAttribute('aria-current')

          // Drive the step's illustration: 0 as it enters the bottom of the screen, 1 by 40% from the top.
          const sceneProgress = reducedMotion
            ? 1
            : Math.max(0, Math.min(1, (window.innerHeight - stepCenters[index]) / (window.innerHeight * .6)))
          step.style.setProperty('--scene-p', sceneProgress.toFixed(3))

          const image = step.querySelector('.service-photo')
          if (image && !reducedMotion) {
            const offset = Math.max(-20, Math.min(20, (window.innerHeight / 2 - stepCenters[index]) * .035))
            image.style.setProperty('--image-parallax', `${offset}px`)
          }
        })

        finish.classList.toggle('is-ready', complete)
        setActiveService((current) => current === currentIndex ? current : currentIndex)
        setRoadmapComplete((current) => current === complete ? current : complete)
      })
    }

    let observer
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      steps.forEach((step) => step.classList.add('is-visible'))
    } else {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      }, { rootMargin: '0px 0px -12% 0px', threshold: .12 })
      steps.forEach((step) => observer.observe(step))
    }

    buildRoute()
    updateRoute()
    // Rebuild the route whenever the roadmap's size changes (images/fonts loading, resize).
    let rebuildFrame = 0
    let lastWidth = roadmap.clientWidth
    let lastHeight = roadmap.scrollHeight
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      if (roadmap.clientWidth === lastWidth && roadmap.scrollHeight === lastHeight) return
      lastWidth = roadmap.clientWidth
      lastHeight = roadmap.scrollHeight
      window.cancelAnimationFrame(rebuildFrame)
      rebuildFrame = window.requestAnimationFrame(() => {
        buildRoute()
        updateRoute()
      })
    })
    resizeObserver?.observe(roadmap)
    window.addEventListener('scroll', updateRoute, { passive: true })
    window.addEventListener('resize', updateRoute)
    return () => {
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(rebuildFrame)
      observer?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', updateRoute)
      window.removeEventListener('resize', updateRoute)
    }
  }, [location.pathname])

  useEffect(() => {
    const wrapper = splitJourneyRef.current
    if (!wrapper) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const visualImages = Array.from(wrapper.querySelectorAll('.split-visual-image'))
    const landmarkLayers = Array.from(wrapper.querySelectorAll('.who-landmark'))
    const visual = wrapper.querySelector('.split-visual-sticky')
    const plane = wrapper.querySelector('.who-plane')
    const revealSpacer = wrapper.querySelector('.who-reveal-spacer')
    const scene = wrapper.querySelector('.who-scene')
    const nextSection = wrapper.nextElementSibling
    // Plane geometry in the scene image (fractions of its width/height) and its nose-up heading.
    const PLANE_CENTER = [0.778, 0.123]
    const PLANE_HALF_HEIGHT = 0.09
    const PLANE_HEADING_DEG = 19
    const PLANE_CRUISE_RATE = 0.12
    const PLANE_CLEARANCE = 18
    const clamp = (value) => Math.max(0, Math.min(1, value))
    // Fraction of the pinned scroll at which every layer has fully appeared; the rest is a short hold.
    const revealEnd = 0.5

    const updateScrollEffects = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const bounds = wrapper.getBoundingClientRect()
        const visualBounds = visual?.getBoundingClientRect()
        const sectionIsVisible = bounds.bottom > 0 && bounds.top < window.innerHeight
        const isMobileLayout = window.matchMedia('(max-width: 900px)').matches

        // Desktop: start as soon as the image locks into its sticky position and finish
        // just before the next section enters (the spacer adds room after the text).
        let pinnedProgress = 0
        // Scroll (px) past the point where every layer has fully appeared; drives the plane's cruise.
        let scrolledAfterReveal = 0
        if (revealSpacer && !isMobileLayout && !reducedMotion) {
          const visualTop = visual ? parseFloat(window.getComputedStyle(visual).top) || 0 : 0
          const spacerBottom = revealSpacer.getBoundingClientRect().bottom - bounds.top
          const wrapperTopAtEnd = window.innerHeight - spacerBottom
          const revealScroll = Math.max(visualTop - wrapperTopAtEnd, 1)
          const scrolled = visualTop - bounds.top
          pinnedProgress = clamp(scrolled / revealScroll)
          scrolledAfterReveal = Math.max(0, scrolled - revealScroll * revealEnd)
        }

        const progress = reducedMotion
          ? (sectionIsVisible ? 1 : 0)
          : isMobileLayout && visualBounds
            ? clamp((window.innerHeight - visualBounds.top) / Math.max(window.innerHeight, 1))
            : clamp(pinnedProgress / revealEnd)

        if (!reducedMotion) {
          const offset = (clamp((window.innerHeight / 2 - bounds.top) / Math.max(bounds.height, 1)) - 0.5) * -40
          visualImages.forEach((image) => {
            image.style.setProperty('--visual-parallax', `${offset}px`)
          })
        }

        landmarkLayers.forEach((layer, index) => {
          const layerProgress = clamp((progress - index * 0.11) / 0.24)
          layer.style.opacity = String(layerProgress)
          layer.style.transform = `translate3d(0, ${16 * (1 - layerProgress)}%, 0) scale(${0.86 + layerProgress * 0.14})`
        })

        if (plane) {
          // Gentle linear entrance that flows straight into the cruise (the plane never stops).
          const planeProgress = clamp((progress - 0.5) / 0.5)
          let flightX = 0
          let flightY = 0
          let headingFix = 0
          let escapeFade = 1
          if (!reducedMotion && !isMobileLayout && scene && nextSection) {
            const sceneBounds = scene.getBoundingClientRect()
            const startX = sceneBounds.left + sceneBounds.width * PLANE_CENTER[0]
            const startY = sceneBounds.top + sceneBounds.height * PLANE_CENTER[1]
            const planeBottom = startY + sceneBounds.height * PLANE_HALF_HEIGHT
            // Flight target: just past the "Find Us" menu in the header.
            const findUs = Array.from(document.querySelectorAll('.header .dropdown-toggle'))
              .find((element) => element.offsetParent !== null)
            const target = findUs?.getBoundingClientRect()
            const targetX = target ? target.right + 80 : window.innerWidth * 0.75
            const targetY = target ? target.top + target.height / 2 : 40
            const rise = Math.max(startY - targetY, 1)
            const run = Math.max(targetX - startX, rise * 0.5)
            // Slow cruise along the heading, then just ahead of the rising section (near miss).
            const cruiseLift = scrolledAfterReveal * PLANE_CRUISE_RATE
            const neededLift = Math.max(0, planeBottom + PLANE_CLEARANCE - nextSection.getBoundingClientRect().top)
            const lift = Math.max(cruiseLift, neededLift)
            const travel = lift / rise
            flightX = travel * run
            flightY = -lift
            headingFix = Math.max(-14, Math.min(14, PLANE_HEADING_DEG - (Math.atan2(rise, run) * 180) / Math.PI))
            escapeFade = 1 - clamp((travel - 0.75) / 0.3)
          }
          plane.style.opacity = String(planeProgress * escapeFade)
          plane.style.transform = `translate3d(calc(${-10 * (1 - planeProgress)}% + ${flightX}px), calc(${4 * (1 - planeProgress)}% + ${flightY}px), 0) scale(${0.9 + planeProgress * 0.1}) rotate(${3 * (1 - planeProgress) + headingFix * Math.min(1, flightX / 120)}deg)`
        }
      })
    }

    updateScrollEffects()
    window.addEventListener('scroll', updateScrollEffects, { passive: true })
    window.addEventListener('resize', updateScrollEffects)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateScrollEffects)
      window.removeEventListener('resize', updateScrollEffects)
    }
  }, [location.pathname])

  // Reveal the service section upward as it enters the viewport.
  useEffect(() => {
    const section = serviceSectionRef.current
    if (!section) return undefined

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      section.classList.add('is-entered')
      return undefined
    }

    if (typeof IntersectionObserver === 'undefined') {
      section.classList.add('is-entered')
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add('is-entered')
          observer.disconnect()
        }
      },
      { threshold: 0.08 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [location.pathname])

  // Trigger slide-in entrance animation for the countries sticky panel
  useEffect(() => {
    const section = countriesSectionRef.current
    if (!section) return undefined
    const cards = Array.from(section.querySelectorAll('.country-story-card'))
    if (cards.length === 0) return undefined

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      cards.forEach((card) => card.classList.add('is-visible'))
      return undefined
    }

    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          cardObserver.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px 100px 0px', threshold: 0.01 })

    cards.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${(index % 2) * 90}ms`)
      cardObserver.observe(card)
    })

    return () => cardObserver.disconnect()
  }, [location.pathname])

  useEffect(() => {
    const section = countriesSectionRef.current
    if (!section) return undefined
    const panel = section.querySelector('.countries-sticky-panel')
    const heading = section.querySelector('#countries-title')
    if (!panel || !heading) return undefined

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      panel.classList.add('is-entered')
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          panel.classList.add('is-entered')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px 100px 0px', threshold: 0.01 }
    )
    observer.observe(heading)
    return () => observer.disconnect()
  }, [location.pathname])

  return (
    <div className="site">
      <header className="header is-scrolled">
        <Link className="brand" to="/" aria-label="G-TEC Global Campus home">
          <img className="brand-logo" src={logoOnLight} alt="G-TEC Global Campus" />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation" ref={navRef}>
          <span className="nav-indicator" ref={navIndicatorRef} aria-hidden="true" />
          <Link {...navProps('home')} to="/">Home</Link>
          <Link {...navProps('about')} to="/about/">About</Link>
          <Link {...navProps('services')} to="/services/">Services</Link>
          <Link {...navProps('countries')} to="/our-countries/">Study Destinations</Link>
          <Link {...navProps('universities')} to="/universities/">Universities</Link>
          <div className={`dropdown${findUsOpen ? ' open' : ''}`} onMouseLeave={() => setFindUsOpen(false)}>
            <button
              type="button"
              className={`dropdown-toggle${activeNav === 'findus' ? ' active' : ''}`}
              data-nav="findus"
              aria-expanded={findUsOpen}
              aria-haspopup="true"
              onClick={() => { setFindUsOpen((open) => !open); setGuideOpen(false) }}
            >
              Find Us<span className="dropdown-arrow" aria-hidden="true" />
            </button>
            <div className="dropdown-menu" role="menu">
              <Link role="menuitem" to="/gc-india/" onClick={(event) => { setFindUsOpen(false); event.currentTarget.blur() }}>GC India</Link>
              <Link role="menuitem" to="/gc-oman/" onClick={(event) => { setFindUsOpen(false); event.currentTarget.blur() }}>GC Oman</Link>
              <Link role="menuitem" to="/gc-jeddha/" onClick={(event) => { setFindUsOpen(false); event.currentTarget.blur() }}>GC Jeddah</Link>
              <Link role="menuitem" to="/gc-bahrain/" onClick={(event) => { setFindUsOpen(false); event.currentTarget.blur() }}>GC Bahrain</Link>
              <Link role="menuitem" to="/gc-sri-lanka/" onClick={(event) => { setFindUsOpen(false); event.currentTarget.blur() }}>GC Sri Lanka</Link>
            </div>
          </div>
          <div className={`dropdown${guideOpen ? ' open' : ''}`} onMouseLeave={() => setGuideOpen(false)}>
            <button
              type="button"
              className={`dropdown-toggle${activeNav === 'guide' ? ' active' : ''}`}
              data-nav="guide"
              aria-expanded={guideOpen}
              aria-haspopup="true"
              onClick={() => { setGuideOpen((open) => !open); setFindUsOpen(false) }}
            >
              More<span className="dropdown-arrow" aria-hidden="true" />
            </button>
            <div className="dropdown-menu" role="menu">
              {studyGuideLinks.map(([label, to]) => (
                <Link key={to} role="menuitem" to={to} onClick={(event) => { setGuideOpen(false); event.currentTarget.blur() }}>{label}</Link>
              ))}
            </div>
          </div>
        </nav>
        <div className="header-actions">
          <a className="guidance-button" href="/contact/">
            <span>Get free guidance</span>
            <ArrowRight aria-hidden="true" />
          </a>
          <button className="menu-button" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      {menuOpen && <div className="mobile-nav-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {[
            ['Home', '/'],
            ['About', '/about/'],
            ['Services', '/services/'],
            ['Study Destinations', '/our-countries/'],
            ['Universities', '/universities/'],
          ].map(([label, to]) => (
            <Link key={label} to={to} onClick={() => setMenuOpen(false)}>{label}</Link>
          ))}
          <div className={`mobile-find-us${findUsOpen ? ' open' : ''}`}>
            <button type="button" aria-expanded={findUsOpen} onClick={() => setFindUsOpen((open) => !open)}>
              Find Us<span className="dropdown-arrow" aria-hidden="true" />
            </button>
            {findUsOpen && (
              <div className="mobile-find-us-links">
                <Link to="/gc-india/" onClick={() => { setMenuOpen(false); setFindUsOpen(false) }}>GC India</Link>
                <Link to="/gc-oman/" onClick={() => { setMenuOpen(false); setFindUsOpen(false) }}>GC Oman</Link>
                <Link to="/gc-jeddha/" onClick={() => { setMenuOpen(false); setFindUsOpen(false) }}>GC Jeddah</Link>
                <Link to="/gc-bahrain/" onClick={() => { setMenuOpen(false); setFindUsOpen(false) }}>GC Bahrain</Link>
                <Link to="/gc-sri-lanka/" onClick={() => { setMenuOpen(false); setFindUsOpen(false) }}>GC Sri Lanka</Link>
              </div>
            )}
          </div>
          <div className={`mobile-find-us${guideOpen ? ' open' : ''}`}>
            <button type="button" aria-expanded={guideOpen} onClick={() => setGuideOpen((open) => !open)}>
              More<span className="dropdown-arrow" aria-hidden="true" />
            </button>
            {guideOpen && (
              <div className="mobile-find-us-links">
                {studyGuideLinks.map(([label, to]) => (
                  <Link key={to} to={to} onClick={() => { setMenuOpen(false); setGuideOpen(false) }}>{label}</Link>
                ))}
              </div>
            )}
          </div>
          <Link className="mobile-nav-cta" to="/contact/" onClick={() => setMenuOpen(false)}>Get free guidance <ArrowRight aria-hidden="true" /></Link>
        </nav>
      )}


      <main>
        {location.pathname === '/' ? (
        <>
        <div className="hero-pin">
        <section className="hero">
          <HeroCountryMosaic />
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="hero-eyebrow">Study abroad with G-TEC</span>
              <h1>Step Out.<br />Explore More.<br /><span>Study Globally.</span></h1>
              {/* On phones only the first sentence shows (hero-copy-more is hidden) so the hero stays short. */}
              <p>We serve over 30+ countries and collaborate with more than 100+ universities, offering a wide range of courses.<span className="hero-copy-more"> Our mission is to provide guidance and support to students wishing to pursue education abroad, helping them navigate the complex process of studying internationally with ease.</span></p>
              {/* Phone-only: swipeable destination photos, each one opens its country page. */}
              <div className="hero-dest">
                <div className="hero-dest-head">
                  <span>Popular destinations</span>
                  <Link to="/our-countries/">See all <ArrowRight aria-hidden="true" /></Link>
                </div>
                <div className="hero-dest-row">
                  {featuredCountries.map(([name, slug, image], index) => (
                    <Link className="hero-dest-card" to={`/country/${slug}/`} key={slug}>
                      <ImageWithFallback src={image.startsWith('http') ? image : `${BASE}/wp-content/uploads/${image}`} alt="" loading="lazy" decoding="async" />
                      <span><b aria-hidden="true">{featuredCountryFlags[index]}</b> {name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        </div>

        <section className="partners" aria-label="Partner universities">
          <div className="partner-track">
            {universityLogos.concat(universityLogos).map(([directory, file], index) => (
              <ImageWithFallback key={`${file}-${index}`} src={`${BASE}/wp-content/uploads/${directory}/${file}`} alt="University partner" loading="lazy" />
            ))}
          </div>
        </section>

        <div className="split-scroll-wrapper" ref={splitJourneyRef}>
          <div className="split-visual-sticky" aria-hidden="true">
            <div className="split-visual-panel">
              <div className="split-visual-scene split-scene-who is-active">
                <div className="split-visual-spawn">
                  <div className="split-visual-float who-float">
                    <div className="split-visual-image who-scene">
                      {WHO_LANDMARK_LAYERS.map(([name, origin]) => (
                        <img
                          key={name}
                          className="who-layer who-landmark"
                          src={`/who-layers/${name}.webp`}
                          style={{ transformOrigin: origin }}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      ))}
                      <img className="who-layer who-plane" src="/who-layers/plane.webp" alt="" loading="lazy" decoding="async" />
                      <img className="who-layer who-front" src="/who-layers/front.webp" alt="" loading="lazy" decoding="async" />
                    </div>
                  </div>
                </div>
                <span className="visual-caption">A world of opportunity</span>
              </div>
            </div>
          </div>

          <div className="split-scroll-content">
            <section className="split-scroll-section who-section" aria-labelledby="who-title">
              <p className="eyebrow">Who We Are</p>
              <h2 id="who-title">Your Global Learning Partner</h2>
              <ul className="check-list split-check-list">
                {whoBenefits.map((benefit) => (
                  <li key={benefit}>
                    {benefit}
                  </li>
                ))}
              </ul>
              <p className="who-lead-text">
                At G-TEC Global Campus Study Abroad, we provide end-to-end support for students aspiring to study overseas. From career counselling and university admissions to visa processing and post-arrival assistance, our dedicated team ensures a seamless and successful international education journey.
              </p>
              <div className="who-stats-grid">
                <div><StatCounter target={30} /><span>Countries</span></div>
                <div><StatCounter target={100} /><span>Universities</span></div>
                <div><StatCounter target={500} /><span>Branches</span></div>
                <div><StatCounter target={100} /><span>Courses</span></div>
              </div>
              <Link className="blue-button who-cta-button" to="/contact/">Get Free Guidance</Link>
            </section>
            <div className="who-reveal-spacer" aria-hidden="true" />
          </div>
        </div>

        <section className="countries-split-section" ref={countriesSectionRef} aria-labelledby="countries-title">
          <div className="countries-split-inner">
            <div className="countries-cards-scroll-col">
              <div className="split-country-grid">
                {featuredCountries.map(([name, slug, image, summary], index) => (
                  <Link
                    className="country-card country-story-card"
                    to={`/country/${slug}/`}
                    key={slug}
                  >
                    <ImageWithFallback src={image.startsWith('http') ? image : `${BASE}/wp-content/uploads/${image}`} alt={name} loading="lazy" />
                    <div>
                      <span>{featuredCountryFlags[index]} Study destination</span>
                      <h3>{name}</h3>
                      <p>{summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="countries-info-sticky-col">
              <div className="countries-sticky-panel">
                <p className="eyebrow">Countries We Offer</p>
                <h2 id="countries-title">Why Choose Your Preferred Study Destination?</h2>
                <ul className="check-list split-country-benefits">
                  <li>Globally Recognized Degrees from leading universities and institutions.</li>
                  <li>Career & Employment Opportunities with access to international job markets.</li>
                  <li>Scholarships & Affordable Study Options available in many countries.</li>
                  <li>Cultural Exposure & Personal Growth through a diverse international environment.</li>
                </ul>
                <a className="blue-button split-country-cta" href="/our-countries/">Explore Study Destinations</a>
              </div>
            </div>
          </div>
        </section>

        <section className="services section-shell" ref={serviceSectionRef} aria-labelledby="services-title">
          <div className="section-heading">
            <p className="eyebrow">Our Service Areas</p>
            <h2 id="services-title">Your Gateway to Abroad Study</h2>
          </div>
          <aside
            className="roadmap-progress"
            ref={roadmapProgressRef}
            role="progressbar"
            aria-label="Service journey progress"
            aria-valuemin={1}
            aria-valuemax={serviceRoadmapSteps.length + 1}
            aria-valuenow={roadmapComplete ? serviceRoadmapSteps.length + 1 : activeService + 1}
            aria-valuetext={`Step ${roadmapComplete ? serviceRoadmapSteps.length + 1 : activeService + 1} of ${serviceRoadmapSteps.length + 1}`}
          >
            <span className="roadmap-progress-label">
              Step <strong>{roadmapComplete ? serviceRoadmapSteps.length + 1 : activeService + 1}</strong> / {serviceRoadmapSteps.length + 1}
            </span>
            <span className="roadmap-progress-track">
              <span className="roadmap-progress-fill" ref={roadmapProgressFillRef} />
            </span>
          </aside>

          <div className="service-roadmap" ref={roadmapRef}>
            <span className="journey-decoration journey-decoration-left" aria-hidden="true">
              <svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" /><path d="M5 16h22M16 5c4 4 4 18 0 22M16 5c-4 4-4 18 0 22" /></svg>
            </span>
            <span className="journey-decoration journey-decoration-right" aria-hidden="true">✦</span>
            <svg className="journey-svg" aria-hidden="true">
              <defs>
                <linearGradient id="service-route-gradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#088cd0" />
                  <stop offset="100%" stopColor="#088cd0" />
                </linearGradient>
                <linearGradient id="service-plane-gradient" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="55%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#088cd0" />
                </linearGradient>
              </defs>
              <path className="journey-path-ghost" ref={roadmapGhostPathRef} />
              <path className="journey-road-center" />
              <path className="journey-connectors" ref={roadmapConnectorsRef} />
              <path className="journey-path-progress" ref={roadmapPathRef} />
              <g className="journey-traveller" ref={travellerRef}>
                <circle className="traveller-glow" r="20" />
                <AirlinerShape />
              </g>
            </svg>

            <ol className="journey-steps" aria-label="Our service journey">
              {serviceRoadmapSteps.map((step, index) => (
                <li
                  className={`journey-step has-service-scene side-${index % 2 === 0 ? 'left' : 'right'}`}
                  key={step.slug}
                  style={{ '--node-shift': index % 2 === 0 ? '32px' : '-32px' }}
                >
                  <span className="roadmap-node" aria-hidden="true">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </span>
                  <a className="service-card" href={`/service/${step.slug}/`}>
                    <ImageWithFallback
                      className="service-photo"
                      src={serviceImages[step.imageIndex]}
                      alt={step.name}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="service-card-shade" aria-hidden="true" />
                    <span className="service-card-content">
                      <span className="service-card-kicker">Step {String(index + 1).padStart(2, '0')}</span>
                      <h3>{step.name}</h3>
                      <span className="service-card-description">{step.description}</span>
                    </span>
                  </a>
                  <ServiceScene sceneId={step.sceneId} title={step.name} />
                </li>
              ))}
            </ol>

            <div className={`roadmap-finish${takeoff ? ' is-launching' : ''}`}>
              <span className="roadmap-finish-node" aria-hidden="true"><span>{String(serviceRoadmapSteps.length + 1).padStart(2, '0')}</span></span>
              <p>Fly</p>
              <Link className="roadmap-cta" to="/contact/" onClick={startJourney} tabIndex={roadmapComplete ? 0 : -1} aria-hidden={!roadmapComplete}>
                Start your journey <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="programs section-shell" aria-labelledby="programs-title" style={{ '--n': studyAreas.length }}>
          <div className="section-heading">
            <p className="eyebrow">Explore Your Options</p>
            <h2 id="programs-title">Our <span>Main Streams</span></h2>
          </div>
          <StudyAreaScroll />
        </section>

        <Suspense fallback={<div className="tg-section" style={{ minHeight: 600 }} />}>
          <TestimonialGlobe />
        </Suspense>
        </>
        ) : (
          <Suspense fallback={<div className="route-loading">Loading...</div>}>
            <Pages />
          </Suspense>
        )}
      </main>

      <EnquiryPopup open={enquiryOpen} onClose={closeEnquiry} />

      {takeoff && <TakeoffOverlay x={takeoff.x} y={takeoff.y} onDone={finishTakeoff} />}

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <img className="footer-logo" src={logoOnDark} alt="G-TEC Global Campus" loading="lazy" />
            <p>G-TEC Global Campus provides expert study abroad guidance and international education support worldwide.</p>
          </div>
          <div>
            <h3>Our Service</h3>
            {serviceRoadmapSteps.map(({ name, slug }) => <a href={`/service/${slug}/`} key={slug}>{name}</a>)}
          </div>
          <div>
            <h3>Useful Links</h3>
            <a href="/">Home</a><a href="/about/">About</a><a href="/services/">Services</a>
            <a href="/our-countries/">Study Destinations</a><a href="/contact/">Contact</a>
            {studyGuideLinks.map(([label, to]) => <a href={to} key={to}>{label}</a>)}
          </div>
          <div>
            <h3>Contact Us</h3>
            <a href="tel:+917902233944">+91 7902 233 944</a>
            <a href="mailto:info@gtecglobalcampus.net">info@gtecglobalcampus.net</a>
            <p>G-TEC Global Campus, Calicut, Kerala, India</p>
          </div>
        </div>
        <div className="copyright">© 2026 G-TEC Global Campus. All rights reserved.</div>
      </footer>
    </div>
  )
}

export default App
