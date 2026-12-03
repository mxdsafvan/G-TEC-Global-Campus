import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, Clock, Search } from 'lucide-react'
import ImageWithFallback from './ImageWithFallback.jsx'
import { studyAreas } from './studyAreas.js'
import StudyAreaPage from './StudyAreaPage.jsx'
import UniversityFinder from './UniversityFinder.jsx'
import ContactPage from './ContactPage.jsx'
import './ArticlePages.css'
import { AccommodationPage, EducationLoanPage, HowToApplyPage, WhyStudyAbroadPage } from './GuidePages.jsx'
import { AboutPage, ArticleBody, CountriesHub, CountryDetail, ServiceDetail, ServicesHub, TestimonialPage } from './SitePages.jsx'
import { blogPosts, company, newsPosts, offices, testimonials } from './content/siteContent.js'

const posts = blogPosts
const officeMapLocations = {
  'gc-jeddha': {
    query: '21.5299498,39.1782428',
    href: 'https://www.google.com/maps/place/G-TEC+EDUCATION+Regional+Office+-+Jeddah/@21.5299498,19.666524,5z/data=!4m10!1m2!2m1!1sjeddah+gtec+global+campus!3m6!1s0x15c3cf33b525b8bd:0xc86d70845d2dc39c!8m2!3d21.5299498!4d39.1782428!15sChlqZWRkYWggZ3RlYyBnbG9iYWwgY2FtcHVzkgEWZWR1Y2F0aW9uYWxfY29uc3VsdGFudOABAA!16s%2Fg%2F11zkq9ptr3?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D',
  },
  'gc-bahrain': {
    query: '26.2164091,50.5800456',
    href: 'https://www.google.com/maps/place/G-TEC+COMPUTER+EDUCATION+BAHRAIN/@25.7169211,48.666413,8.56z/data=!4m10!1m2!2m1!1sbahrain+gtec+global+campus!3m6!1s0x3e49af13e4c85f89:0x528fe561cba2fe82!8m2!3d26.2164091!4d50.5800456!15sChpiYWhyYWluIGd0ZWMgZ2xvYmFsIGNhbXB1c5IBF2VkdWNhdGlvbmFsX2luc3RpdHV0aW9u4AEA!16s%2Fg%2F11fj48dxvm?hl=en-US&entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D',
  },
  'gc-sri-lanka': {
    query: '6.8701948,79.8793858',
    href: 'https://www.google.com/maps/place/Global+Technological+Campus+(Pvt)+Ltd/@6.8701948,79.8793858,17z/',
  },
}

function PageHero({ eyebrow, title }) {
  return (
    <section className="inner-hero">
      <p>{eyebrow}</p>
      <h1>{title}</h1>
    </section>
  )
}

// Text length of a post, used for the "x min read" label (about 200 words a minute).
const postText = (post) => post.sections.flatMap(([heading, lines]) => [heading, ...lines.flat()]).join(' ')
const readingTime = (post) => Math.max(1, Math.round(postText(post).split(/\s+/).length / 200))

// Posts ship a small "thumb" for cards and a larger "image" for the article page (public/media/).
function cardImageProps(post, sizes, smallWidth, largeWidth) {
  if (!post.thumb) return { src: post.image }
  return { src: post.thumb, srcSet: `${post.thumb} ${smallWidth}w, ${post.image} ${largeWidth}w`, sizes }
}

function PostPage({ post, eyebrow, variant = 'blog' }) {
  if (!post) return null
  const isNews = variant === 'news'
  const related = isNews ? [] : posts.filter((item) => item.slug !== post.slug).slice(0, 3)
  return (
    <article className="inner-page">
      <PageHero eyebrow={eyebrow || post.category || post.date} title={post.title} />
      <div className={`post-layout ${isNews ? 'post-layout-news' : 'post-layout-blog'}`}>
        <nav className="post-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to={isNews ? '/news/' : '/blogs/'}>{isNews ? 'News' : 'Blog'}</Link>
        </nav>
        {!isNews && (
          <>
            <p className="post-meta">
              {post.category && <span className="post-meta-tag">{post.category}</span>}
              <span><CalendarDays aria-hidden="true" />{post.date}</span>
              <span><Clock aria-hidden="true" />{readingTime(post)} min read</span>
            </p>
            <figure className="post-banner">
              <ImageWithFallback src={post.image} alt={post.title} fetchPriority="high" />
            </figure>
          </>
        )}
        <div className="post-body">
          <ArticleBody sections={post.sections} links={post.links} />
          {isNews ? (
            <Link className="blue-button" to="/contact/">Book a Free Counseling Session</Link>
          ) : (
            <div className="post-help">
              <div>
                <h3>We are here to help you</h3>
                <p>Get free, personalised guidance on universities, applications, scholarships and visas.</p>
              </div>
              <Link className="post-help-button" to="/contact/">Connect now <ArrowRight aria-hidden="true" /></Link>
            </div>
          )}
        </div>
        {isNews && (
          <aside className="post-aside">
            <figure className="post-poster">
              <ImageWithFallback src={post.image} alt={post.title} fetchPriority="high" />
            </figure>
            <div className="post-aside-card">
              <h3>Have questions about this update?</h3>
              <p>Our counsellors can explain how it affects your study plans.</p>
              <Link to="/contact/">Talk to our team <ArrowRight aria-hidden="true" /></Link>
            </div>
          </aside>
        )}
      </div>
      {related.length > 0 && (
        <section className="post-related" aria-labelledby="post-related-title">
          <div className="post-related-inner">
            <p className="blog-section-label">Explore more</p>
            <h2 id="post-related-title">More from our blog</h2>
            <div className="blog-card-grid">
              {related.map((item) => <BlogCard post={item} key={item.slug} />)}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}

function BlogCard({ post }) {
  return (
    <Link className="blog-card" to={`/${post.slug}/`}>
      <span className="blog-card-image">
        <ImageWithFallback loading="lazy" decoding="async" {...cardImageProps(post, '(max-width: 640px) 100vw, 380px', 800, 1600)} alt="" />
        {post.category && <span className="blog-card-tag">{post.category}</span>}
      </span>
      <span className="blog-card-copy">
        <span className="blog-post-date">{post.date} · {readingTime(post)} min read</span>
        <strong>{post.title}</strong>
        <span className="blog-card-summary">{post.summary}</span>
        <span className="blog-read-link">Read article <ArrowRight aria-hidden="true" /></span>
      </span>
    </Link>
  )
}

function BlogIndex() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const categories = ['All', ...new Set(posts.map((post) => post.category).filter(Boolean))]
  const normalizedQuery = query.trim().toLowerCase()
  const filteredPosts = posts.filter((post) => (
    (category === 'All' || post.category === category)
    && `${post.title} ${post.summary} ${post.date} ${postText(post)}`.toLowerCase().includes(normalizedQuery)
  ))
  const [featuredPost, ...remainingPosts] = filteredPosts
  const featuredTopics = featuredPost ? featuredPost.sections.map(([heading]) => heading).filter(Boolean).slice(0, 4) : []

  return (
    <article className="inner-page blog-index-page">
      <section className="blog-hero">
        <div className="blog-hero-inner">
          <p className="blog-eyebrow"><BookOpen aria-hidden="true" /> G-TEC Global Campus Insights</p>
          <h1>Ideas for your next <span>global step</span></h1>
          <p>In-depth guides to popular study destinations: universities, courses, scholarships, part-time work rules, visas and intakes, written by our study abroad counsellors.</p>
          <div className="blog-hero-meta">
            <span>{posts.length} in-depth guides</span>
            <span>{categories.length - 1} destinations</span>
            <span>Updated {posts[0]?.date}</span>
          </div>
        </div>
      </section>

      <div className="blog-content">
        <div className="blog-toolbar">
          <div>
            <p className="blog-section-label">Explore the blog</p>
            <h2>Latest stories</h2>
          </div>
          <label className="blog-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              aria-label="Search blog articles"
              placeholder="Search articles"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>

        <div className="blog-filters" role="group" aria-label="Filter by destination">
          {categories.map((item) => (
            <button key={item} type="button" aria-pressed={category === item} className={category === item ? 'is-active' : undefined} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>

        {featuredPost ? (
          <>
            <Link className="blog-featured" to={`/${featuredPost.slug}/`}>
              <span className="blog-featured-image">
                <ImageWithFallback fetchPriority="high" decoding="async" {...cardImageProps(featuredPost, '(max-width: 900px) 100vw, 640px', 800, 1600)} alt="" />
                <span className="blog-featured-tag">Featured article</span>
              </span>
              <span className="blog-featured-copy">
                <span className="blog-post-date">{featuredPost.category && `${featuredPost.category} · `}{featuredPost.date} · {readingTime(featuredPost)} min read</span>
                <strong className="blog-featured-title">{featuredPost.title}</strong>
                <span className="blog-featured-summary">{featuredPost.summary}</span>
                {featuredTopics.length > 0 && (
                  <span className="blog-featured-topics">
                    <b>Inside this guide</b>
                    {featuredTopics.map((topic) => <span key={topic}>{topic}</span>)}
                  </span>
                )}
                <span className="blog-read-link">Read article <ArrowRight aria-hidden="true" /></span>
              </span>
            </Link>

            {remainingPosts.length > 0 && (
              <div className="blog-card-grid">
                {remainingPosts.map((post) => <BlogCard post={post} key={post.slug} />)}
              </div>
            )}
          </>
        ) : (
          <p className="blog-empty" role="status">No articles match your search. Try a different word or destination.</p>
        )}

        <section className="blog-cta">
          <div>
            <h2>Not sure which destination is right for you?</h2>
            <p>Talk to a G-TEC counsellor for free. We will compare countries, courses, costs and visa routes for your profile.</p>
          </div>
          <Link className="post-help-button" to="/contact/">Book free counselling <ArrowRight aria-hidden="true" /></Link>
        </section>
      </div>
    </article>
  )
}

export default function Pages() {
  const location = useLocation()

  useEffect(() => {
    // A link with a #section (e.g. "Browse courses" → #courses) lands on that section; otherwise start at the top.
    const id = location.hash.slice(1)
    if (!id) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return undefined
    }
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(id)
      // Scroll only the window (scrollIntoView would also scroll overflow-hidden wrappers).
      const headerOffset = 96
      const top = target ? target.getBoundingClientRect().top + window.scrollY - headerOffset : 0
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  const path = location.pathname.replace(/^\/+|\/+$/g, '')
  const parts = path.split('/').filter(Boolean)
  const first = parts[0]

  if (first === 'service' && parts[1]) return <ServiceDetail slug={parts[1]} />
  if (first === 'country' && parts[1]) return <CountryDetail slug={parts[1]} />
  if (first === 'visa' && parts[1] && newsPosts.some((post) => post.slug === parts[1])) {
    return <PostPage post={newsPosts.find((post) => post.slug === parts[1])} eyebrow="News & Visa Updates" variant="news" />
  }
  if (first === 'testimonials' && parts[1] && testimonials.some((item) => item.slug === parts[1])) return <TestimonialPage slug={parts[1]} />
  if (posts.some((post) => post.slug === path)) return <PostPage post={posts.find((post) => post.slug === path)} />

  if (first === 'about') return <AboutPage />
  if (first === 'universities') return <UniversityFinder />
  if (first === 'why-study-abroad') return <WhyStudyAbroadPage />
  if (first === 'how-to-apply') return <HowToApplyPage />
  if (first === 'education-loan') return <EducationLoanPage />
  if (first === 'accommodation') return <AccommodationPage />

  if (first === 'services') return <ServicesHub />
  if (first === 'our-countries') return <CountriesHub />

  if (first === 'blogs') {
    return <BlogIndex />
  }

  if (first === 'news') {
    return (
      <article className="inner-page">
        <PageHero eyebrow="News" title="Stay Updated with Global Campus" />
        <div className="inner-content">
          <p className="page-intro">Explore the latest study-abroad announcements, visa updates and opportunities for international students and graduates.</p>
          <div className="news-grid">
            {newsPosts.map((post) => (
              <Link className="content-card news-card" to={`/visa/${post.slug}/`} key={post.slug}>
                <div className="news-card-image-wrap">
                  <ImageWithFallback loading="lazy" decoding="async" {...cardImageProps(post, '(max-width: 640px) 100vw, 380px', 560, 960)} alt="" className="news-card-image" />
                </div>
                <div className="news-card-copy">
                  <span>Visa & Study Update</span>
                  <h3>{post.title}</h3>
                  <p>{post.summary}</p>
                  <b>Read article <ArrowRight aria-hidden="true" /></b>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </article>
    )
  }

  const areaAliases = { 'jobs/computer-science-and-information-technology': 'computer-science-and-information-technology' }
  const studyArea = studyAreas.find((area) => area.href === (areaAliases[path] || path))
  if (studyArea) return <StudyAreaPage key={studyArea.slug} area={studyArea} />

  if (first === 'our-programs') {
    return (
      <article className="inner-page">
        <PageHero eyebrow="Courses" title="Our Main Streams" />
        <div className="inner-content">
          <div className="card-grid">
            {studyAreas.map((area) => (
              <Link className="content-card" to={`/${area.href}/#courses`} key={area.slug}>
                <span>{area.courses.length} courses</span>
                <h3>{area.name}</h3>
                <p>{area.courses.slice(0, 4).join(', ')}{area.courses.length > 4 ? ', and more.' : '.'}</p>
                <b>Explore this area →</b>
              </Link>
            ))}
          </div>
        </div>
      </article>
    )
  }

  if (first === 'contact') return <ContactPage />

  if (offices[first] || first === 'gc-uae') {
    const office = offices[first]
    if (!office) {
      return (
        <article className="inner-page">
          <PageHero eyebrow="Trusted by Thousands" title="GC UAE" />
          <div className="inner-content two-column">
            <div>
              <h2>Your Global Journey Starts with the Right Decision</h2>
              <p>Our team helps you explore suitable destinations, universities and programs, with guidance for applications and admissions.</p>
              <Link className="blue-button" to="/contact/">Talk to Our Team</Link>
            </div>
            <div className="detail-panel"><h3>Contact</h3><p><a href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a></p><p><a href={`mailto:${company.email}`}>{company.email}</a></p></div>
          </div>
        </article>
      )
    }
    const mapLocation = officeMapLocations[first]
    const mapQuery = mapLocation?.query || office.address
    const mapHref = mapLocation?.href || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`
    const mapZoom = mapLocation ? 17 : 15
    return (
      <article className="inner-page">
        <PageHero eyebrow={office.banner} title={office.name} />
        <div className="inner-content two-column">
          <div>
            <h2>{office.title}</h2>
            <p>{office.text}</p>
            <p className="eyebrow" style={{ marginTop: 28 }}>{office.label}</p>
            <h2>{office.title2}</h2>
            <p>{office.text2}</p>
            <a className="blue-button" href={`tel:${office.phone.replace(/\s/g, '')}`}>Connect Now {office.phone}</a>
          </div>
          <div className="detail-panel">
            <h3>Visit Us</h3>
            <p>{office.address}</p>
            <h3>Call Us</h3>
            <p><a href={`tel:${office.phone.replace(/\s/g, '')}`}>{office.phone}</a></p>
            {office.website && (
              <>
                <h3>Website</h3>
                <p><a className="office-website" href={office.website} target="_blank" rel="noreferrer">Global Campus Sri Lanka ↗</a></p>
              </>
            )}
            <h3>Follow Us</h3>
            <ul className="check-list">{office.social.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
          </div>
        </div>
        <section className="office-map-section" aria-labelledby="office-map-title">
          <div className="office-map-heading">
            <div>
              <p className="eyebrow">Find Us</p>
              <h2 id="office-map-title">{office.name} location</h2>
              <p>{office.address}</p>
            </div>
            <a
              className="office-map-link"
              href={mapHref}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="office-map">
            <iframe
              title={`Map showing ${office.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${mapZoom}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </article>
    )
  }

  return (
    <article className="inner-page">
      <PageHero eyebrow="G-TEC Global Campus" title="Page Not Found" />
      <div className="inner-content"><p>The page you requested could not be found.</p><Link className="blue-button" to="/">Return Home</Link></div>
    </article>
  )
}
