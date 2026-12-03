import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const OPEN_WIDTH = 240
const BOOK_GAP = 44
const spineWidths = [24, 40, 30, 52, 34, 46, 28]
const bookColors = ['#9b4b50', '#694097', '#b16a18', '#5c6e2c', '#283747', '#9d4f70', '#287447', '#147e79']
const clamp = (value, max) => Math.max(0, Math.min(value, max))
const smoothstep = (value) => (value < 0.5
  ? 2 * value * value
  : 1 - ((-2 * value + 2) ** 2) / 2)

// `request` ({ index }) opens a book from outside (e.g. the course list); `onActiveChange` reports the open book.
export default function CourseBookShelf({ courses, areaName, request, onActiveChange }) {
  const initialIndex = 0
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const stageRef = useRef(null)
  const wrapperRefs = useRef([])
  const progressRef = useRef(null)
  const wheelLocked = useRef(false)
  const wheelTimeout = useRef(null)
  const animationState = useRef({
    current: initialIndex,
    target: initialIndex,
  })

  useEffect(() => {
    if (!courses.length) return undefined

    const widths = courses.map((_, index) => spineWidths[index % spineWidths.length])
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stage = stageRef.current
    let frameId

    const onWheel = (event) => {
      const horizontalDelta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX
      if (!horizontalDelta || (!event.shiftKey && Math.abs(horizontalDelta) <= Math.abs(event.deltaY))) return

      const state = animationState.current
      const lastIndex = courses.length - 1
      event.preventDefault()
      if (wheelLocked.current) return

      const nextTarget = clamp(state.target + Math.sign(horizontalDelta), lastIndex)
      if (nextTarget === state.target) return

      wheelLocked.current = true
      state.target = nextTarget
      wheelTimeout.current = window.setTimeout(() => {
        wheelLocked.current = false
      }, 550)
    }

    const animate = () => {
      const state = animationState.current
      const difference = state.target - state.current
      state.current = reducedMotion || Math.abs(difference) < 0.005
        ? state.target
        : state.current + difference * 0.045

      const positions = []
      let left = 0
      for (let index = 0; index < courses.length; index += 1) {
        positions[index] = left
        const openness = Math.max(0, 1 - Math.abs(index - state.current))
        const eased = smoothstep(openness)
        left += widths[index] + eased * (OPEN_WIDTH - widths[index]) + BOOK_GAP
      }

      const centerOf = (index) => {
        const openness = Math.max(0, 1 - Math.abs(index - state.current))
        const eased = smoothstep(openness)
        const width = widths[index] + eased * (OPEN_WIDTH - widths[index])
        return positions[index] + width / 2
      }

      const previous = Math.floor(state.current)
      const next = Math.min(previous + 1, courses.length - 1)
      const fraction = state.current - previous
      const cameraX = centerOf(previous) * (1 - fraction) + centerOf(next) * fraction
      const nextActiveIndex = Math.round(state.current)
      setActiveIndex((current) => current === nextActiveIndex ? current : nextActiveIndex)

      wrapperRefs.current.forEach((wrapper, index) => {
        if (!wrapper) return

        const difference = index - state.current
        const openness = Math.max(0, 1 - Math.abs(difference))
        const eased = smoothstep(openness)
        const x = positions[index] - cameraX + (1 - eased) * (widths[index] / 2)
        const z = eased * 60
        const rotateY = (1 - eased) * 90
        const zIndex = Math.round(100 - Math.abs(difference) * 10)

        wrapper.style.zIndex = String(zIndex)
        wrapper.style.transform = `translateX(${x}px) translateZ(${z}px)`

        const hinge = wrapper.querySelector('.study-book-hinge')
        if (hinge) hinge.style.transform = `translateZ(${widths[index] / 2}px) rotateY(${rotateY}deg)`

        const spine = wrapper.querySelector('.study-book-spine')
        if (spine) spine.style.filter = `brightness(${0.84 + openness * 0.16})`
      })

      if (progressRef.current) {
        const progress = courses.length > 1 ? state.current / (courses.length - 1) : 1
        progressRef.current.style.transform = `scaleX(${progress})`
      }

      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)
    stage?.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      cancelAnimationFrame(frameId)
      stage?.removeEventListener('wheel', onWheel)
      if (wheelTimeout.current) window.clearTimeout(wheelTimeout.current)
    }
  }, [courses])

  const selectBook = (index) => {
    animationState.current.target = clamp(index, courses.length - 1)
  }

  useEffect(() => {
    if (request) animationState.current.target = clamp(request.index, courses.length - 1)
  }, [request, courses.length])

  useEffect(() => {
    onActiveChange?.(activeIndex)
  }, [activeIndex, onActiveChange])

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      selectBook(animationState.current.target + (event.key === 'ArrowRight' ? 1 : -1))
    }
  }

  const activeCourse = courses[activeIndex]

  return (
    <section className="study-area-books" aria-label={`Subjects in ${areaName}`}>
      <div
        className="study-books-stage"
        ref={stageRef}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Interactive subject book carousel. Use the arrow keys or scroll to browse."
      >
        <div className="study-books-scene">
          {courses.map((course, index) => {
            const bookWidth = spineWidths[index % spineWidths.length]
            const bookHeight = 300 + ((index * 37) % 90)
            const bookColor = bookColors[index % bookColors.length]
            const spineFontSize = course.length >= 35 ? '8px' : course.length >= 28 ? '9px' : '12px'
            const longestWordLength = Math.max(...course.split(/\s+/).map((word) => word.length))
            const titleFontSize = longestWordLength >= 16
              ? '18px'
              : longestWordLength >= 13
                ? '22px'
                : longestWordLength >= 11
                  ? '28px'
                  : '32px'

            return (
              <button
                className={`study-book-wrapper${index === activeIndex ? ' active' : ''}`}
                key={course}
                ref={(element) => { wrapperRefs.current[index] = element }}
                type="button"
                style={{
                  '--book-height': `${bookHeight}px`,
                  '--book-width': `${bookWidth}px`,
                  '--book-half-width': `${bookWidth / 2}px`,
                  '--book-half-height': `${bookHeight / 2}px`,
                  '--book-color': bookColor,
                  '--book-number': `"${String(index + 1).padStart(2, '0')}"`,
                  '--book-spine-title-size': spineFontSize,
                  '--book-title-size': titleFontSize,
                }}
                aria-label={`Show subject book: ${course}`}
                aria-pressed={index === activeIndex}
                onClick={() => selectBook(index)}
                onFocus={() => selectBook(index)}
              >
                <span className="study-book">
                  <span className="study-book-hinge">
                    <span className="study-book-face study-book-front">
                      <span className="study-book-cover-title">{course}</span>
                      <span className="study-book-cover-number">{String(index + 1).padStart(2, '0')}</span>
                      <span className="study-book-cover-footer">GLOBAL CAMPUS · SUBJECT COLLECTION</span>
                    </span>
                    <span className="study-book-face study-book-inside" />
                  </span>
                  <span className="study-book-face study-book-back" />
                  <span className="study-book-face study-book-spine">
                    <span>{course}</span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="study-books-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </div>

      <div className="study-books-footer" aria-live="polite">
        <div><span>Selected subject</span><strong>{activeCourse}</strong></div>
        <Link to="/contact/">Ask About This Subject <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
