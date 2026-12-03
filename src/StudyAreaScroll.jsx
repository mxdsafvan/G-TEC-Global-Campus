import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import ImageWithFallback from './ImageWithFallback.jsx'
import { studyAreas } from './studyAreas.js'

function StudyAreaCard({ area, index, total, progress, range, targetScale }) {
  const reduceMotion = useReducedMotion()
  const scale = useTransform(progress, range, [1, targetScale])

  return (
    <div className="study-area-sticky" style={{ '--i': index, '--n': total }}>
      <motion.div
        className="study-area-stack-card"
        style={{
          scale: reduceMotion ? 1 : scale,
          top: `calc(-5vh + ${index * 15 + 260}px)`,
        }}
      >
        <Link className="study-area-card" to={`/${area.href}/#courses`}>
          <ImageWithFallback
            className="study-area-card-image"
            src={area.image}
            alt={area.name}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
          <div className="study-area-card-content">
            <span className="study-area-card-count">{area.courses.length} courses</span>
            <h3>{area.name}</h3>
            <span className="study-area-card-action">
              Browse courses <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>
      </motion.div>
    </div>
  )
}

export default function StudyAreaScroll() {
  const container = useRef(null)
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end'],
  })

  return (
    <div className="study-area-scroll-list" ref={container}>
      {studyAreas.map((area, index) => (
        <StudyAreaCard
          key={area.slug}
          area={area}
          index={index}
          total={studyAreas.length}
          progress={scrollYProgress}
          range={[index * 0.13, 1]}
          targetScale={Math.max(0.65, 1 - (studyAreas.length - index - 1) * 0.055)}
        />
      ))}
    </div>
  )
}
