import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, GraduationCap, MousePointerClick } from 'lucide-react'
import ImageWithFallback from './ImageWithFallback.jsx'
import CourseBookShelf from './CourseBookShelf.jsx'
import { studyAreas } from './studyAreas.js'
import './StudyAreaPage.css'

// One template for every study area page: photo hero, book shelf, full course list, help prompt, other areas.
export default function StudyAreaPage({ area }) {
  const shelfRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [request, setRequest] = useState(null)
  const otherAreas = studyAreas.filter((item) => item.slug !== area.slug)

  const openCourse = (index) => {
    setRequest({ index })
    shelfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <article className="inner-page sa-page">
      <section className="sa-hero">
        <ImageWithFallback className="sa-hero-image" src={area.image} alt="" decoding="async" fetchPriority="high" />
        <div className="sa-hero-inner">
          <nav className="sa-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span>
            <Link to="/our-programs/">Study Areas</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{area.name}</span>
          </nav>
          <p className="sa-eyebrow">Study Area</p>
          <h1>{area.name}</h1>
          <p className="sa-lead">
            {area.courses.length} subjects you can study abroad in {area.name.toLowerCase()}. Pick one and our counsellors will
            help you choose the right country, university and intake.
          </p>
          <div className="sa-hero-actions">
            <a className="sa-btn sa-btn-primary" href="#courses">Browse {area.courses.length} courses <ArrowRight aria-hidden="true" /></a>
            <Link className="sa-btn sa-btn-ghost" to="/contact/">Get free guidance</Link>
          </div>
        </div>
      </section>

      <section className="sa-section sa-shelf" id="courses" ref={shelfRef}>
        <header className="sa-head">
          <div>
            <p className="sa-kicker"><BookOpen aria-hidden="true" /> Course shelf</p>
            <h2>Courses in {area.name}</h2>
          </div>
          <p className="sa-hint"><MousePointerClick aria-hidden="true" /> Click a book, scroll sideways or use the arrow keys</p>
        </header>
        <div className="sa-shelf-panel">
          <CourseBookShelf
            key={area.slug}
            areaName={area.name}
            courses={area.courses}
            request={request}
            onActiveChange={setActiveIndex}
          />
        </div>
      </section>

      <section className="sa-section" aria-labelledby="sa-all-title">
        <header className="sa-head">
          <div>
            <p className="sa-kicker">All subjects</p>
            <h2 id="sa-all-title">Every course in this area</h2>
          </div>
          <span className="sa-count">{area.courses.length} courses</span>
        </header>
        <ol className={`sa-course-grid${area.courses.length <= 9 ? ' sa-course-grid--few' : ''}`}>
          {area.courses.map((course, index) => (
            <li key={course}>
              <button
                type="button"
                className={index === activeIndex ? 'is-active' : undefined}
                aria-pressed={index === activeIndex}
                onClick={() => openCourse(index)}
              >
                <span className="sa-course-top">
                  <span className="sa-course-num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="sa-course-go" aria-hidden="true"><ArrowRight /></span>
                </span>
                <span className="sa-course-name">{course}</span>
                <span className="sa-course-meta">
                  <BookOpen aria-hidden="true" /> {index === activeIndex ? 'Open on the shelf' : 'View on the shelf'}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="sa-section">
        <div className="sa-cta">
          <span className="sa-cta-icon" aria-hidden="true"><GraduationCap /></span>
          <div>
            <h2>Not sure which course is right for you?</h2>
            <p>Talk to a G-TEC counsellor for free. We match your profile to courses, countries, costs and visa options.</p>
          </div>
          <Link className="sa-btn sa-btn-primary" to="/contact/">Book free counselling <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="sa-section sa-others" aria-labelledby="sa-others-title">
        <header className="sa-head">
          <div>
            <p className="sa-kicker">Keep exploring</p>
            <h2 id="sa-others-title">Other study areas</h2>
          </div>
          <Link className="sa-all-link" to="/our-programs/">See all <ArrowRight aria-hidden="true" /></Link>
        </header>
        <div className="sa-other-grid">
          {otherAreas.map((item) => (
            <Link className="sa-other-card" to={`/${item.href}/#courses`} key={item.slug}>
              <ImageWithFallback src={item.image} alt="" loading="lazy" decoding="async" />
              <span className="sa-other-copy">
                <small>{item.courses.length} courses</small>
                <strong>{item.name}</strong>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}
