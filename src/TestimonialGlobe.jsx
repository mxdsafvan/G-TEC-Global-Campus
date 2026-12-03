import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, GraduationCap, Play, Quote, X } from 'lucide-react'
import { instagramProfile, reelEmbedUrl, reelFace, reelName, reelUrl, testimonialReels } from './content/testimonials.js'
import './TestimonialGlobe.css'

/**
 * Student stories: a realistic, slowly turning Earth (left) with students' faces dotted all around it,
 * and a story card (right) playing the chosen student's video. A thin line joins the chosen face to the card.
 * Drag to spin the globe; click a face (or use the arrows) to change the story.
 */

const EARTH_DAY = '/media/earth/earth-day.webp'
const EARTH_SPECULAR = '/media/earth/earth-specular.webp'
const EARTH_CLOUDS = '/media/earth/earth-clouds.webp'
const START_TILT = 0.3
const AUTO_SPIN = 0.08 // radians per second
const RING_COLORS = ['#088cd0', '#111827', '#e63946', '#5cb8ea', '#0670b4', '#111827', '#088cd0', '#5cb8ea']

// Where the faces sit: points on land, spread over every continent (longitude, latitude in degrees).
// These are only positions on the globe, not where each student went.
const LAND_SPOTS = [
  [-100, 41], [12, 50], [78, 22], [-57, -9], [22, 6], [134, -25],
  [-116, 58], [98, 47], [26, -22], [-66, -32], [112, 30], [62, 60],
  [31, -15], [148, 42],
]

// Same mapping as the Earth texture on three.js's sphere: longitude 0 faces +x, east goes towards -z.
function landVector(lon, lat) {
  const phi = (lat * Math.PI) / 180
  const lambda = (lon * Math.PI) / 180
  return new THREE.Vector3(Math.cos(phi) * Math.cos(lambda), Math.sin(phi), -Math.cos(phi) * Math.sin(lambda))
}
const facePositions = (count) => Array.from({ length: count }, (_, i) => landVector(...LAND_SPOTS[i % LAND_SPOTS.length]))

// The centre of the globe as seen by the camera: whichever face passes it becomes the story shown.
const FRONT = new THREE.Vector3(0, 0, 1)

// Globe rotation (yaw, pitch) that brings a face's spot to the exact centre of the globe, facing the viewer.
function centreRotation(anchor) {
  return {
    yaw: -Math.atan2(anchor.x, anchor.z),
    pitch: Math.atan2(anchor.y, Math.hypot(anchor.x, anchor.z)),
  }
}

const atmosphereShader = {
  vertexShader: `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    varying vec3 vNormal;
    void main() {
      // Bright next to the Earth, fading to nothing at the outer edge (no hard ring).
      float intensity = pow(max(0.0, 0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 5.0);
      gl_FragColor = vec4(0.45, 0.75, 1.0, clamp(intensity, 0.0, 1.0) * 0.85);
    }`,
}

function EarthGlobe({ reels, selected, onSelect, onOpen, lineRef, lineTargetRef, stageRef }) {
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const faceRefs = useRef([])
  const selectedRef = useRef(selected)
  const focusRef = useRef(null)
  const autoPickRef = useRef(null)
  const onSelectRef = useRef(onSelect)
  const focusRequest = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])

  // A face chosen by click or arrow turns to the front; one picked up by the rotation itself does not.
  useEffect(() => {
    selectedRef.current = selected
    if (autoPickRef.current === selected) autoPickRef.current = null
    else focusRef.current = selected
  }, [selected])

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 0, 4.3)

    // Sunlight from the upper left, plus soft fill so the night side is still readable.
    const sun = new THREE.DirectionalLight(0xffffff, 2.6)
    sun.position.set(-3, 2, 3)
    scene.add(sun, new THREE.AmbientLight(0x9fbfff, 0.75))

    let loaded = 0
    const loader = new THREE.TextureLoader()
    const load = (url, srgb) => {
      const texture = loader.load(url, () => { loaded += 1; if (loaded === 3) setReady(true) })
      if (srgb) texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      return texture
    }

    const globe = new THREE.Group()
    globe.rotation.x = START_TILT
    scene.add(globe)
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 96),
      new THREE.MeshPhongMaterial({
        map: load(EARTH_DAY, true),
        specularMap: load(EARTH_SPECULAR, false),
        specular: new THREE.Color(0x4a6a8a),
        shininess: 18,
      }),
    )
    globe.add(earth)
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(1.012, 96, 96),
      new THREE.MeshPhongMaterial({ map: load(EARTH_CLOUDS, true), transparent: true, opacity: 0.85, depthWrite: false }),
    )
    globe.add(clouds)
    scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(1.16, 64, 64),
      new THREE.ShaderMaterial({ ...atmosphereShader, side: THREE.BackSide, transparent: true, depthWrite: false }),
    ))

    const anchors = facePositions(reels.length)
    const world = new THREE.Vector3()
    const toCamera = new THREE.Vector3()
    const state = { hovering: false, dragging: false, moved: 0, px: 0, py: 0, spinVel: 0, tiltVel: 0, idle: 0, last: 0 }
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let alive = true

    const resize = () => {
      width = host.clientWidth
      height = host.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = camera.aspect < 1 ? 4.7 / camera.aspect : 4.7
      camera.updateProjectionMatrix()
    }

    // Move each face to its spot on the globe (far-side faces fade out) and draw the line to the card.
    const placeFaces = () => {
      globe.updateMatrixWorld()
      let chosen = null
      let best = -1
      let bestScore = -2
      let currentScore = -2
      anchors.forEach((anchor, index) => {
        const button = faceRefs.current[index]
        if (!button) return
        world.copy(anchor).multiplyScalar(1.03).applyMatrix4(globe.matrixWorld)
        toCamera.copy(camera.position).sub(world).normalize()
        const normal = world.clone().normalize()
        const facing = normal.dot(toCamera)
        const score = normal.dot(FRONT)
        if (score > bestScore) { bestScore = score; best = index }
        if (index === selectedRef.current) currentScore = score
        world.project(camera)
        const x = (world.x * 0.5 + 0.5) * width
        const y = (-world.y * 0.5 + 0.5) * height
        const shown = facing > 0.12
        const isChosen = index === selectedRef.current
        const scale = (0.55 + Math.max(0, facing) * 0.5) * (isChosen ? 1.3 : 1)
        button.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`
        button.style.opacity = shown ? String(Math.min(1, (facing - 0.12) * 4)) : '0'
        button.style.zIndex = String(Math.round(facing * 100) + (isChosen ? 200 : 10))
        button.tabIndex = shown ? 0 : -1
        button.dataset.hidden = shown ? 'false' : 'true'
        if (isChosen) chosen = { x, y, alpha: shown ? Math.min(1, (facing - 0.12) * 4) : 0 }
      })
      // As the globe turns, hand the card to the face now nearest the front (with a little slack so it does not flicker).
      if (focusRef.current === null && best !== selectedRef.current && bestScore > currentScore + 0.05 && autoPickRef.current === null) {
        autoPickRef.current = best
        onSelectRef.current(best)
      }
      const line = lineRef.current
      const target = lineTargetRef.current
      const stage = stageRef.current
      if (!line || !target || !stage) return
      const targetBox = target.getBoundingClientRect()
      if (!chosen || !targetBox.width || window.innerWidth < 981) {
        line.style.opacity = '0'
        return
      }
      const stageBox = stage.getBoundingClientRect()
      const hostBox = host.getBoundingClientRect()
      line.setAttribute('x1', (hostBox.left - stageBox.left + chosen.x).toFixed(1))
      line.setAttribute('y1', (hostBox.top - stageBox.top + chosen.y).toFixed(1))
      line.setAttribute('x2', (targetBox.left + targetBox.width / 2 - stageBox.left).toFixed(1))
      line.setAttribute('y2', (targetBox.top + targetBox.height / 2 - stageBox.top).toFixed(1))
      line.style.opacity = String(chosen.alpha)
    }

    const render = () => {
      renderer.render(scene, camera)
      placeFaces()
    }

    const shortestTurn = (from, to) => {
      let diff = (to - from) % (Math.PI * 2)
      if (diff > Math.PI) diff -= Math.PI * 2
      if (diff < -Math.PI) diff += Math.PI * 2
      return diff
    }

    const tick = (now) => {
      frame = 0
      if (!alive || !visible || document.hidden) return
      const dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 0.016
      state.last = now
      if (!state.dragging) {
        if (focusRef.current !== null) {
          // Turn and tilt the globe so the chosen face comes to the centre.
          const { yaw, pitch } = centreRotation(anchors[focusRef.current])
          const turn = shortestTurn(globe.rotation.y, yaw)
          const tilt = pitch - globe.rotation.x
          globe.rotation.y += turn * Math.min(1, dt * 2.6)
          globe.rotation.x += tilt * Math.min(1, dt * 2.6)
          if (Math.abs(turn) < 0.003 && Math.abs(tilt) < 0.003) {
            focusRef.current = null
            state.idle = now
          }
        } else if (!state.hovering) {
          globe.rotation.y += state.spinVel * dt
          globe.rotation.x += state.tiltVel * dt
          state.spinVel *= Math.pow(0.04, dt)
          state.tiltVel *= Math.pow(0.04, dt)
          // Once idle, resume the slow spin and ease back to the resting tilt (until then the chosen face stays centred).
          if (now - state.idle > 2500) {
            globe.rotation.y += AUTO_SPIN * dt
            globe.rotation.x += (START_TILT - globe.rotation.x) * Math.min(1, dt * 0.5)
          }
        }
      }
      clouds.rotation.y += dt * 0.012
      render()
      frame = requestAnimationFrame(tick)
    }
    const run = () => {
      if (reduced) {
        if (focusRef.current !== null) {
          const { yaw, pitch } = centreRotation(anchors[focusRef.current])
          globe.rotation.y = yaw
          globe.rotation.x = pitch
          focusRef.current = null
        }
        render()
        return
      }
      if (!frame && alive) {
        state.last = 0
        frame = requestAnimationFrame(tick)
      }
    }
    focusRequest.current = run

    const onDown = (event) => {
      if (event.target.closest('.tg-face')) return
      host.setPointerCapture(event.pointerId)
      state.dragging = true
      state.px = event.clientX
      state.py = event.clientY
      state.spinVel = 0
      state.tiltVel = 0
      focusRef.current = null
      host.dataset.dragging = ''
    }
    const onMove = (event) => {
      if (!state.dragging) return
      const size = Math.min(width, height) * 0.4
      const dx = event.clientX - state.px
      const dy = event.clientY - state.py
      state.px = event.clientX
      state.py = event.clientY
      globe.rotation.y += dx / size
      globe.rotation.x = Math.max(-1, Math.min(1, globe.rotation.x + dy / size))
      state.spinVel = (dx / size) * 30
      state.tiltVel = (dy / size) * 30
      state.idle = performance.now()
      if (reduced) render()
    }
    const onUp = () => {
      if (!state.dragging) return
      state.dragging = false
      state.idle = performance.now()
      delete host.dataset.dragging
    }
    // Hold the globe still while the pointer is on a face, so it is easy to click.
    const onOver = (event) => { state.hovering = Boolean(event.target.closest('.tg-face')) }
    const onLeave = () => { state.hovering = false }

    host.addEventListener('pointerover', onOver)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('pointerdown', onDown)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerup', onUp)
    host.addEventListener('pointercancel', onUp)
    const resizeObserver = new ResizeObserver(() => { resize(); render() })
    resizeObserver.observe(host)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) run()
    })
    visibilityObserver.observe(host)
    const onVisibility = () => { if (!document.hidden) run() }
    document.addEventListener('visibilitychange', onVisibility)
    resize()
    run()

    return () => {
      alive = false
      focusRequest.current = null
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointerover', onOver)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerup', onUp)
      host.removeEventListener('pointercancel', onUp)
      scene.traverse((object) => {
        if (!object.isMesh) return
        object.geometry.dispose()
        Object.values(object.material).forEach((value) => { if (value && value.isTexture) value.dispose() })
        object.material.dispose()
      })
      renderer.dispose()
    }
  }, [reels, lineRef, lineTargetRef, stageRef])

  // Restart the loop (or, for reduced motion, redraw once) when the story changes.
  useEffect(() => { focusRequest.current?.() }, [selected])

  return (
    <div className={`tg-globe${ready ? ' is-ready' : ''}`} ref={hostRef}>
      <canvas ref={canvasRef} className="tg-canvas" aria-hidden="true" />
      {reels.map((story, index) => (
        <button
          key={`${typeof story === 'object' ? story.id : story}-${index}`}
          type="button"
          className={`tg-face${index === selected ? ' is-active' : ''}`}
          style={{ '--ring': RING_COLORS[index % RING_COLORS.length] }}
          ref={(node) => { faceRefs.current[index] = node }}
          onClick={() => (index === selected ? onOpen(index) : onSelect(index))}
          aria-label={index === selected ? `Watch student story ${index + 1}` : `Show student story ${index + 1}`}
          aria-pressed={index === selected}
        >
          <img src={reelFace(story)} alt="" width="64" height="64" loading="lazy" draggable="false" />
        </button>
      ))}
      <p className="tg-hint" aria-hidden="true">Drag to spin · tap a face, tap again to watch</p>
    </div>
  )
}

function StoryModal({ reels, index, onClose, onStep }) {
  const id = reels[index]
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onStep(1)
      if (event.key === 'ArrowLeft') onStep(-1)
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, onStep])

  return (
    <div className="tg-modal" role="dialog" aria-modal="true" aria-label={`Student story ${index + 1} of ${reels.length}`} onClick={onClose}>
      <div className="tg-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="tg-modal-head">
          <img src={reelFace(id)} alt="" width="40" height="40" />
          <strong>Student story {index + 1} of {reels.length}</strong>
          <button type="button" className="tg-modal-close" onClick={onClose} ref={closeRef} aria-label="Close video"><X /></button>
        </div>
        <div className="tg-modal-video">
          <iframe
            key={index}
            src={reelEmbedUrl(id)}
            title={`Student story ${index + 1}`}
            allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
            allowFullScreen
          />
        </div>
        <div className="tg-modal-foot">
          <button type="button" onClick={() => onStep(-1)} aria-label="Previous story"><ChevronLeft /></button>
          <a href={reelUrl(id)} target="_blank" rel="noreferrer">Watch on Instagram <ExternalLink aria-hidden="true" /></a>
          <button type="button" onClick={() => onStep(1)} aria-label="Next story"><ChevronRight /></button>
        </div>
      </div>
    </div>
  )
}

export default function TestimonialGlobe() {
  const reels = testimonialReels
  const [selected, setSelected] = useState(10)
  const stageRef = useRef(null)
  const lineRef = useRef(null)
  const lineTargetRef = useRef(null)
  const id = reels[selected]
  const [watching, setWatching] = useState(null)
  const step = useCallback((direction) => setSelected((current) => (current + direction + reels.length) % reels.length), [reels.length])
  const closeVideo = useCallback(() => setWatching(null), [])
  // The pop-up keeps its own place in the list, so the turning globe never swaps the video being watched.
  const stepVideo = useCallback((direction) => setWatching((current) => (current === null ? current : (current + direction + reels.length) % reels.length)), [reels.length])

  return (
    <section className="tg-section" aria-labelledby="tg-title">
      <div className="tg-stage" ref={stageRef}>
        <svg className="tg-line" aria-hidden="true"><line ref={lineRef} /></svg>

        {/* Heading sits before the globe in the markup so phones show it first; on desktop the grid puts it top-right. */}
        <div className="tg-head">
          <p className="tg-eyebrow">Student stories</p>
          <h2 id="tg-title">What our students say, <span>from around the world.</span></h2>
          <div className="tg-stats">
            <span><Play aria-hidden="true" /> Real video testimonials</span>
            <a className="tg-all" href={instagramProfile} target="_blank" rel="noreferrer">Watch all on Instagram <ArrowRight aria-hidden="true" /></a>
          </div>
        </div>

        <EarthGlobe reels={reels} selected={selected} onSelect={setSelected} onOpen={setWatching} lineRef={lineRef} lineTargetRef={lineTargetRef} stageRef={stageRef} />

        <div className="tg-side">

          <article className="tg-card" aria-live="polite">
            <span className="tg-card-dot" ref={lineTargetRef} aria-hidden="true" />
            <div className="tg-card-content" key={selected}>
              <header className="tg-card-head">
                <Quote className="tg-card-quote" aria-hidden="true" />
                <div className="tg-card-nav">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous story"><ChevronLeft /></button>
                  <span>{selected + 1} / {reels.length}</span>
                  <button type="button" onClick={() => step(1)} aria-label="Next story"><ChevronRight /></button>
                </div>
              </header>
              <p className="tg-card-text">Hear how this student started their study abroad journey with G-TEC Global Campus, from the first counselling session to arriving at university.</p>
              <footer className="tg-card-foot">
                <img src={reelFace(id)} alt="" width="64" height="64" style={{ '--ring': RING_COLORS[selected % RING_COLORS.length] }} />
                <div>
                  <strong>Student story {selected + 1}</strong>
                  <span>{reelName(id)}</span>
                </div>
                <button type="button" className="tg-watch" onClick={() => setWatching(selected)}>
                  <Play aria-hidden="true" /> Watch video
                </button>
              </footer>
            </div>
          </article>

          <div className="tg-cta">
            <span className="tg-cta-icon" aria-hidden="true"><GraduationCap /></span>
            <div>
              <strong>Be our next success story</strong>
              <span>Free one-to-one counselling on countries, courses, costs and visas.</span>
            </div>
            <Link to="/contact/" className="tg-cta-link">Book free counselling <ArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
      {watching !== null && <StoryModal reels={reels} index={watching} onClose={closeVideo} onStep={stepVideo} />}
    </section>
  )
}
