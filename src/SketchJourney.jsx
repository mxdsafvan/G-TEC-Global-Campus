import { useId } from 'react'
import './SketchJourney.css'

/*
  Hand-drawn, scroll-driven sketches for the "Your Gateway to Abroad Study" roadmap.
  One continuous story: the same student (blue hoodie, red backpack) walks into every step.

  Progress `--p` (0 → 1) comes from the parent .journey-step's `--scene-p`, set by the roadmap
  scroll code in App.jsx. Each stroke draws itself at its own moment (`--a` start, `--d` length),
  colour fills follow, and small idle loops keep finished scenes alive.
*/

const INK = '#172b45'
const at = (a, d = 0.12) => ({ '--a': a, '--d': d })

/* A stroke that draws itself. */
function L({ d, a = 0, dur = 0.12, w = 3, c = INK, fill = 'none', cls = '' }) {
  return <path className={`sj-draw ${cls}`} style={at(a, dur)} pathLength="1" d={d} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
}
/* A marker-colour fill that fades in. */
function F({ d, a = 0, c, o = 1 }) {
  return <path className="sj-fade" style={at(a, 0.12)} d={d} fill={c} opacity={o} />
}
/* Handwritten text. */
function T({ x, y, children, a = 0, size = 18, c = INK, anchor = 'start', rotate = 0 }) {
  return (
    <text className="sj-fade sj-hand" style={at(a, 0.1)} x={x} y={y} fontSize={size} fill={c} textAnchor={anchor} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      {children}
    </text>
  )
}
/* A group that enters with a motion: pop | drop | rise | slide | stamp | walk */
function M({ kind, a = 0, dur = 0.18, dist, children }) {
  return <g className={`sj-${kind}`} style={{ ...at(a, dur), ...(dist ? { '--dist': dist } : {}) }}>{children}</g>
}

const BLUE = '#5fb3e6'
const SKY = '#d6ecfa'
const RED = '#e2525f'
const YELLOW = '#8fd3f7' /* light blue: page palette is blue, white, black, a little red */
const GREEN = '#0670b4'
const PAPER = '#ffffff'

/* ---------------- facial expressions ----------------
   Head is centred on (0, -80), radius 12. Each face is a small set of marks in head space. */
const ink = { fill: 'none', stroke: INK, strokeLinecap: 'round', strokeLinejoin: 'round' }
const DOT_EYES = (
  <g className="sj-idle-blink">
    <path d="M-4.5,-80 v1 M4.5,-80 v1" {...ink} strokeWidth="2.6" />
  </g>
)
const BLUSH = (
  <>
    <circle cx="-8" cy="-74.5" r="2.6" fill="#ff9aa2" opacity=".8" />
    <circle cx="8" cy="-74.5" r="2.6" fill="#ff9aa2" opacity=".8" />
  </>
)
const SWEAT = (
  <g className="sj-idle-sweat">
    <path d="M14,-88 q-3.5,4.5 0,7 q3.5,-2.5 0,-7z" fill={SKY} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
  </g>
)
const heart = (cx, cy, k = 1) =>
  `M${cx},${cy + 2.6 * k} l${-3.2 * k},${-3.2 * k} a${1.7 * k},${1.7 * k} 0 0,1 ${3.2 * k},${-1.9 * k} a${1.7 * k},${1.7 * k} 0 0,1 ${3.2 * k},${1.9 * k}z`

const FACES = {
  calm: (
    <>
      {DOT_EYES}
      <path d="M-4,-74 q4,3 8,0" {...ink} strokeWidth="2.2" />
    </>
  ),
  /* one brow up, wobbly mouth */
  confused: (
    <>
      {DOT_EYES}
      <path d="M-8.5,-83.5 l4.5,-1.8 M3.5,-83.5 h5" {...ink} strokeWidth="1.9" />
      <path d="M-4.5,-73.5 q2.25,-2.2 4.5,0 q2.25,2.2 4.5,0" {...ink} strokeWidth="2" />
    </>
  ),
  /* eyes up and to the side, mouth pushed sideways, thought dots */
  thinking: (
    <>
      <g className="sj-idle-blink">
        <path d="M-2.5,-82 v0.8 M6,-82 v0.8" {...ink} strokeWidth="2.6" />
      </g>
      <path d="M2.5,-84.5 l5,-1.2" {...ink} strokeWidth="1.9" />
      <path d="M-1,-73.8 q3,1 6,-1" {...ink} strokeWidth="2" />
      <g className="sj-idle-bob">
        <path d="M17,-96 v0.5 M22,-100 v0.5 M27,-104 v0.5" {...ink} strokeWidth="3" />
      </g>
    </>
  ),
  /* worried brows, wavy mouth, sweat drop */
  nervous: (
    <>
      {DOT_EYES}
      <path d="M-8.5,-82.5 l4.5,-2 M8.5,-82.5 l-4.5,-2" {...ink} strokeWidth="1.9" />
      <path d="M-5,-73.5 q1.25,-1.6 2.5,0 q1.25,1.6 2.5,0 q1.25,-1.6 2.5,0 q1.25,1.6 2.5,0" {...ink} strokeWidth="1.8" />
      {SWEAT}
    </>
  ),
  /* angled-down brows, set mouth */
  focused: (
    <>
      {DOT_EYES}
      <path d="M-8.5,-84.5 l4.5,1.6 M8.5,-84.5 l-4.5,1.6" {...ink} strokeWidth="2" />
      <path d="M-3.5,-74 h7" {...ink} strokeWidth="2.2" />
    </>
  ),
  /* big round eyes, raised brows, O mouth, "!" */
  surprised: (
    <>
      <circle cx="-4.5" cy="-80" r="2" fill={INK} />
      <circle cx="4.5" cy="-80" r="2" fill={INK} />
      <path d="M-8,-84.5 q2,-1.8 4,0 M4,-84.5 q2,-1.8 4,0" {...ink} strokeWidth="1.8" />
      <ellipse cx="0" cy="-73" rx="2.2" ry="2.9" fill={INK} />
      <g className="sj-idle-bob">
        <path d="M20,-104 v9 M20,-90.5 v0.5" {...ink} strokeWidth="3" />
      </g>
    </>
  ),
  /* eyes half closed, little yawn, "z" */
  tired: (
    <>
      <path d="M-7,-80.6 h5 M2,-80.6 h5" {...ink} strokeWidth="2" />
      <path d="M-4.5,-79.2 v0.4 M4.5,-79.2 v0.4" {...ink} strokeWidth="2.4" />
      <ellipse cx="0" cy="-73.5" rx="1.7" ry="2.2" fill={INK} />
      <g className="sj-idle-floatup">
        <text className="sj-hand" x="16" y="-92" fontSize="12" fill={INK}>z</text>
        <text className="sj-hand" x="23" y="-100" fontSize="9" fill={INK}>z</text>
      </g>
    </>
  ),
  /* talking: mouth opens and closes */
  talking: (
    <>
      {DOT_EYES}
      <path d="M-8,-84 q2,-1.2 4,0 M4,-84 q2,-1.2 4,0" {...ink} strokeWidth="1.8" />
      <g className="sj-idle-talk">
        <path d="M-3.5,-75 q3.5,5 7,0z" fill={INK} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </>
  ),
  happy: (
    <>
      <path d="M-7,-79.5 q2.5,-3.5 5,0 M2,-79.5 q2.5,-3.5 5,0" {...ink} strokeWidth="2.4" />
      <path d="M-5.5,-75 q5.5,6 11,0z" fill={INK} />
      {BLUSH}
    </>
  ),
  /* squeezed > < eyes, huge grin, sparkle lines */
  excited: (
    <>
      <path d="M-7.5,-82 l3.5,1.8 l-3.5,1.8 M7.5,-82 l-3.5,1.8 l3.5,1.8" {...ink} strokeWidth="2.1" />
      <path d="M-6.5,-76 q6.5,8.5 13,0z" fill={INK} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d="M-2.6,-71.3 q2.6,-2.6 5.2,0" fill="#ff7b86" />
      {BLUSH}
      <g className="sj-idle-pulse">
        <path d="M-17,-90 l-5,-3 M-15,-97 l-3,-5 M17,-90 l5,-3 M15,-97 l3,-5" {...ink} stroke={YELLOW} strokeWidth="2.4" />
      </g>
    </>
  ),
  /* contented closed eyes, confident lopsided smile */
  proud: (
    <>
      <path d="M-7,-80.5 q2.5,2.5 5,0 M2,-80.5 q2.5,2.5 5,0" {...ink} strokeWidth="2.2" />
      <path d="M-8,-84.5 q2,-1.5 4,-0.5 M4,-85 q2,-1 4,0.5" {...ink} strokeWidth="1.8" />
      <path d="M-4,-74.5 q5,3.8 8.5,-1.8" {...ink} strokeWidth="2.2" />
      {BLUSH}
    </>
  ),
  /* heart eyes, open smile, a heart floating up */
  love: (
    <>
      <g className="sj-idle-pulse">
        <path d={`${heart(-4.5, -81.5, 1)} ${heart(4.5, -81.5, 1)}`} fill={RED} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
      </g>
      <path d="M-5,-75 q5,5.5 10,0z" fill={INK} />
      {BLUSH}
      <g className="sj-idle-floatup">
        <path d={heart(20, -96, 1.4)} fill={RED} />
      </g>
    </>
  ),
}

/* Plays a sequence of expressions: moods = [[name, at], ...] — each face fades in at its `at`
   and fades out when the next one starts. */
function Face({ moods }) {
  return moods.map(([mood, start], i) => {
    const next = moods[i + 1]?.[1]
    const face = (
      <g className="sj-fade" style={at(start, 0.05)}>
        {FACES[mood]}
      </g>
    )
    return next == null ? (
      <g key={i}>{face}</g>
    ) : (
      <g key={i} className="sj-out" style={at(next, 0.05)}>
        {face}
      </g>
    )
  })
}

/* The recurring student. Feet at (x, y). Walks in from the left at the start of every scene. */
function Student({ x, y, a = 0, wave = false, thumbs = false, cap = false, phones = false, hold, moods }) {
  const faceMoods = moods ?? [['calm', a + 0.07]]
  return (
    <g transform={`translate(${x} ${y})`}>
      <M kind="walk" a={a} dur={0.22}>
        <F a={a + 0.08} c={RED} d="M-25,-62 h11 v30 h-11 q-5,-15 0,-30z" />
        <F a={a + 0.08} c={BLUE} d="M-14,-64 q14,-7 28,0 l4,34 q-18,5 -36,0z" />
        <F a={a + 0.08} c="#ffe2c6" d="M-12,-80 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0" />
        <L a={a} dur={0.1} d="M-12,-80 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0" />
        <path className="sj-fade" style={at(a + 0.02, 0.08)} d="M-12,-83 q4,-14 16,-10 q8,2 8,10 q-6,-6 -12,-4 q-6,2 -12,4" fill={INK} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <L a={a + 0.04} dur={0.1} d="M-14,-64 q14,-7 28,0 l4,34 q-18,5 -36,0z" />
        <L a={a + 0.05} dur={0.08} d="M-25,-62 h11 v30 h-11 q-5,-15 0,-30z" />
        <L a={a + 0.06} dur={0.08} d="M-8,-30 l-3,30 M8,-30 l3,30 M-15,0 h8 M9,0 h8" />
        <Face moods={faceMoods} />
        <L a={a + 0.06} dur={0.08} d="M-14,-60 l-9,26" />
        {wave ? (
          <g className="sj-idle-wave">
            <L a={a + 0.07} dur={0.08} d="M14,-60 l12,-24 M26,-84 l-3,-6 M26,-84 l4,-5" />
          </g>
        ) : thumbs ? (
          <L a={a + 0.07} dur={0.08} d="M14,-60 l14,-10 M28,-70 v-9 M28,-70 h5" />
        ) : (
          <L a={a + 0.07} dur={0.08} d="M14,-60 l9,26" />
        )}
        {phones && (
          <>
            <L a={a + 0.1} dur={0.08} w={3.5} d="M-14,-84 q14,-22 28,0" />
            <F a={a + 0.12} c={RED} d="M-18,-88 h7 v12 h-7z M11,-88 h7 v12 h-7z" />
            <L a={a + 0.1} dur={0.06} d="M-18,-88 h7 v12 h-7z M11,-88 h7 v12 h-7z" />
          </>
        )}
        {cap && (
          <M kind="drop" a={a + 0.5} dur={0.2} dist="-60px">
            <F a={a + 0.5} c={INK} d="M-20,-96 l20,-9 l20,9 l-20,9z" />
            <L a={a + 0.5} dur={0.06} d="M-20,-96 l20,-9 l20,9 l-20,9z M-10,-92 v6 q10,5 20,0 v-6 M17,-95 v12" />
            <F a={a + 0.52} c={YELLOW} d="M14,-84 h6 v5 h-6z" />
          </M>
        )}
        {hold}
      </M>
    </g>
  )
}

/* Clouds and birds drift on their own and shift slightly with scroll (parallax). */
function Sky({ birds = true }) {
  const cloud = (x, y, k = 1) => `M${x},${y} q${-12 * k},0 ${-10 * k},${-10 * k} q${2 * k},${-12 * k} ${16 * k},${-8 * k} q${8 * k},${-12 * k} ${22 * k},${-2 * k} q${14 * k},${-2 * k} ${12 * k},${12 * k} q${4 * k},${8 * k} ${-8 * k},${8 * k}z`
  return (
    <g className="sj-par" style={{ '--dist': '-26px' }}>
      <g className="sj-fade" style={at(0, 0.1)}>
        <g className="sj-idle-drift">
          <path d={cloud(36, 44, 1)} fill="#fff" stroke="#a9bfd3" strokeWidth="2" strokeLinejoin="round" />
        </g>
        <g className="sj-idle-drift" style={{ animationDelay: '-4s' }}>
          <path d={cloud(346, 36, 0.8)} fill="#fff" stroke="#a9bfd3" strokeWidth="2" strokeLinejoin="round" />
        </g>
        {birds && (
          <g className="sj-idle-birds">
            <path d="M180,30 q4,-5 8,0 q4,-5 8,0 M204,40 q3,-4 6,0 q3,-4 6,0" fill="none" stroke="#7d93aa" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  )
}

/* Sparkle burst that keeps pulsing once it appears. */
function Burst({ x, y, a, r = 16, c = YELLOW }) {
  return (
    <g className="sj-fade" style={at(a, 0.08)}>
      <g className="sj-idle-burst" style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}>
        <path d={`M${x},${y - r} v-8 M${x},${y + r} v8 M${x - r},${y} h-8 M${x + r},${y} h8 M${x - r * 0.75},${y - r * 0.75} l-6,-6 M${x + r * 0.75},${y - r * 0.75} l6,-6 M${x - r * 0.75},${y + r * 0.75} l-6,6 M${x + r * 0.75},${y + r * 0.75} l6,6`} stroke={c} strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
}

/* Falling confetti loop. */
function Confetti({ a, x0 = 120, x1 = 360 }) {
  const colors = [RED, YELLOW, BLUE, GREEN]
  return (
    <g className="sj-fade" style={at(a, 0.08)}>
      {Array.from({ length: 10 }, (_, i) => {
        const x = x0 + ((x1 - x0) / 9) * i
        return (
          <g key={i} className="sj-idle-confetti" style={{ animationDelay: `${-(i * 0.37) % 2.8}s` }}>
            <rect x={x} y={20 + (i % 3) * 8} width="6" height="10" rx="1.5" fill={colors[i % 4]} transform={`rotate(${i * 37} ${x + 3} ${25 + (i % 3) * 8})`} />
          </g>
        )
      })}
    </g>
  )
}

/* Hand-drawn aeroplane pointing right, centred on (0, 0). Speed lines flicker behind it. */
function SketchPlane({ s = 1, speed = true }) {
  return (
    <g transform={`scale(${s})`}>
      {speed && (
        <g className="sj-idle-speed">
          <path d="M-40,-4 h-16 M-38,4 h-11 M-44,0 h-6" fill="none" stroke="#9fb6cc" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {/* far wing */}
      <path d="M-4,-7 l-12,-15 h8 l16,14z" fill="#d6ecfa" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      {/* tail fin */}
      <path d="M-26,-5 l-8,-14 h7 l11,12z" fill={BLUE} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      {/* fuselage */}
      <path d="M-34,0 q0,-8 10,-8 h38 q13,0 20,8 q-7,7 -20,7 h-38 q-10,0 -10,-7z" fill="#fff" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-28,2 h40" stroke={BLUE} strokeWidth="2.6" strokeLinecap="round" />
      {/* cockpit + windows */}
      <path d="M22,-6 q5,1 8,5 h-8z" fill={INK} />
      <path d="M-16,-3 v1 M-9,-3 v1 M-2,-3 v1 M5,-3 v1 M12,-3 v1" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      {/* near wing */}
      <path d="M-6,3 l-14,17 h9 l19,-16z" fill="#d6ecfa" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  )
}

/* A plane looping along a path once its moment in the scroll arrives (rotate="auto" follows the path). */
function FlyingPlane({ path, a, dur = '6s', s = 0.6, delay = '0s', trail = false }) {
  return (
    <g className="sj-fade" style={at(a, 0.08)}>
      {trail && (
        <path className="sj-idle-flow" d={path} fill="none" stroke="#9fb6cc" strokeWidth="2.2" strokeDasharray="5 9" strokeLinecap="round" />
      )}
      <g>
        <animateMotion path={path} dur={dur} begin={delay} repeatCount="indefinite" rotate="auto" />
        <SketchPlane s={s} />
      </g>
    </g>
  )
}

/* Ground line + soft wash shared by every scene, drawn first so each sketch starts the same way. */
function Ground({ y = 270, birds = true }) {
  return (
    <>
      <Sky birds={birds} />
      <F a={0} c={SKY} o={0.55} d="M60,260 q140,-210 290,-40 q30,50 -40,60 q-180,30 -250,-20z" />
      <L a={0} dur={0.15} w={2.5} d={`M18,${y} q90,-4 180,0 t184,0`} />
    </>
  )
}

/* ---------------- the nine sketches ---------------- */

/* 01 — Which path? A counsellor helps choose the course. */
function Counselling() {
  return (
    <>
      <Ground />
      <Student x={70} y={270} a={0.02} moods={[['confused', 0.09], ['thinking', 0.5], ['excited', 0.66]]} />
      {/* confusion that clears once the idea arrives */}
      <g className="sj-out" style={at(0.5, 0.08)}>
        <g className="sj-fade" style={at(0.06, 0.08)}>
          {[[30, 176, 0], [108, 170, 0.6], [118, 200, 1.2]].map(([x, y, delay]) => (
            <g key={x} className="sj-idle-bob" style={{ animationDelay: `${-delay}s` }}>
              <text className="sj-hand" x={x} y={y} fontSize="24" fill={INK}>?</text>
            </g>
          ))}
        </g>
      </g>
      {/* signpost */}
      <L a={0.2} dur={0.1} w={3.5} d="M250,270 v-170" />
      <M kind="slide" a={0.28} dist="-30px">
        <F a={0.3} c={PAPER} d="M250,110 h70 l12,12 l-12,12 h-70z" />
        <L a={0.28} dur={0.08} d="M250,110 h70 l12,12 l-12,12 h-70z" />
        <T x={260} y={128} a={0.32} size={16}>Engineering</T>
      </M>
      <M kind="slide" a={0.36} dist="30px">
        <F a={0.38} c={PAPER} d="M250,148 h-70 l-12,12 l12,12 h70z" />
        <L a={0.36} dur={0.08} d="M250,148 h-70 l-12,12 l12,12 h70z" />
        <T x={244} y={166} a={0.4} size={16} anchor="end">Business</T>
      </M>
      <M kind="slide" a={0.44} dist="-30px">
        <F a={0.62} c={YELLOW} d="M250,186 h70 l12,12 l-12,12 h-70z" />
        <L a={0.44} dur={0.08} d="M250,186 h70 l12,12 l-12,12 h-70z" />
        <T x={262} y={204} a={0.48} size={16}>Medicine</T>
      </M>
      <L a={0.66} dur={0.08} c={GREEN} w={4} d="M342,190 l7,9 l14,-18" />
      <Burst x={352} y={190} a={0.72} r={18} />
      {/* thought bubble with lightbulb */}
      <M kind="pop" a={0.52}>
        <g transform="translate(-34 -34)">
        <L a={0.52} dur={0.1} d="M96,166 q-6,-30 22,-36 q18,-22 42,-6 q26,0 22,26 q4,24 -24,24 q-18,10 -36,0 q-26,6 -26,-8z" fill={PAPER} />
        <L a={0.55} dur={0.05} d="M96,180 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0 M86,194 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0" />
        <g className="sj-idle-pulse">
          <F a={0.58} c={YELLOW} d="M128,140 a12,12 0 1,1 20,0 q-4,6 -4,12 h-12 q0,-6 -4,-12z" />
          <L a={0.56} dur={0.08} d="M128,140 a12,12 0 1,1 20,0 q-4,6 -4,12 h-12 q0,-6 -4,-12z M133,156 h10" />
        </g>
        </g>
        <L a={0.55} dur={0.05} d="M80,166 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0" />
      </M>
    </>
  )
}

/* 02 — The profile gets checked and verified. */
function Verification() {
  return (
    <>
      <Ground />
      <Student x={64} y={270} a={0.02} thumbs moods={[['nervous', 0.09], ['focused', 0.3], ['surprised', 0.74], ['proud', 0.82]]} />
      {/* clipboard profile */}
      <M kind="rise" a={0.12} dur={0.15}>
        <F a={0.16} c={PAPER} d="M150,60 h150 v190 h-150z" />
        <L a={0.12} dur={0.12} d="M150,60 h150 v190 h-150z" />
        <F a={0.18} c="#c9a27e" d="M198,50 h54 v18 h-54z" />
        <L a={0.16} dur={0.06} d="M198,50 h54 v18 h-54z" />
        <F a={0.24} c={SKY} d="M166,84 h44 v52 h-44z" />
        <L a={0.22} dur={0.08} d="M166,84 h44 v52 h-44z M176,128 q12,-16 24,0 M188,110 m-7,0 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0" />
        <L a={0.28} dur={0.06} d="M222,92 h62" />
        <L a={0.31} dur={0.06} d="M222,112 h48" />
        <L a={0.34} dur={0.06} d="M222,132 h56" />
        <T x={168} y={170} a={0.38} size={17}>Grades</T>
        <T x={244} y={170} a={0.4} size={20} c={GREEN}>A+</T>
        <T x={168} y={198} a={0.42} size={17}>Goals</T>
        <L a={0.44} dur={0.06} c={GREEN} w={3.5} d="M250,192 l5,6 l11,-13" />
        <T x={168} y={226} a={0.46} size={17}>Budget</T>
        <L a={0.48} dur={0.06} c={GREEN} w={3.5} d="M250,220 l5,6 l11,-13" />
      </M>
      {/* magnifier sweeps the profile with scroll */}
      <g className="sj-sweep" style={{ ...at(0.3, 0.4), '--dist': '120px' }}>
        <L a={0.3} dur={0.08} w={3.5} d="M150,160 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0 M188,176 l20,20" />
        <F a={0.32} c="#ffffff" o={0.5} d="M150,160 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0" />
      </g>
      {/* stamp */}
      <M kind="stamp" a={0.74} dur={0.12}>
        <g transform="rotate(-12 304 214)">
          <F a={0.74} c="#fff" o={0.85} d="M246,195 h116 v38 h-116z" />
          <L a={0.74} dur={0.06} c={RED} w={3.5} d="M246,195 h116 v38 h-116z" />
          <T x={304} y={222} a={0.75} size={24} c={RED} anchor="middle">VERIFIED</T>
        </g>
      </M>
      <Burst x={304} y={214} a={0.8} r={70} c={RED} />
    </>
  )
}

/* 03 — Documents go into the application and fly to the university. */
function Documentation() {
  return (
    <>
      <Ground />
      <Student x={58} y={270} a={0.02} moods={[['focused', 0.09], ['nervous', 0.48], ['happy', 0.74]]} />
      {/* documents drop into the envelope */}
      <M kind="drop" a={0.14} dist="-70px">
        <F a={0.16} c={PAPER} d="M110,150 h44 v56 h-44z" />
        <L a={0.14} dur={0.06} d="M110,150 h44 v56 h-44z M118,162 h28 M118,174 h28 M118,186 h18" />
        <T x={111} y={145} a={0.18} size={13}>Transcript</T>
      </M>
      <M kind="drop" a={0.22} dist="-70px">
        <F a={0.24} c={RED} d="M164,152 h36 v50 h-36z" />
        <L a={0.22} dur={0.06} d="M164,152 h36 v50 h-36z M182,170 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0" />
        <T x={160} y={147} a={0.26} size={13}>Passport</T>
      </M>
      {/* envelope */}
      <M kind="rise" a={0.3}>
        <F a={0.34} c={YELLOW} d="M96,206 h120 v58 h-120z" />
        <L a={0.3} dur={0.1} d="M96,206 h120 v58 h-120z M96,206 l60,34 l60,-34" />
        <T x={156} y={258} a={0.38} size={14} anchor="middle">Application</T>
      </M>
      {/* flight path to the university */}
      <path className="sj-fade sj-dash" style={at(0.48, 0.12)} d="M220,200 q60,-120 120,-60" fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="6 8" strokeLinecap="round" />
      <g className="sj-fly" style={at(0.5, 0.3)}>
        <F a={0.5} c={PAPER} d="M214,206 l34,-14 l-10,30 l-6,-10z" />
        <L a={0.5} dur={0.06} d="M214,206 l34,-14 l-10,30 l-6,-10z M232,212 l16,-20" />
      </g>
      {/* university building */}
      <M kind="rise" a={0.6}>
        <F a={0.64} c={PAPER} d="M296,180 h84 v90 h-84z" />
        <L a={0.6} dur={0.1} d="M290,180 l48,-30 l48,30z M296,180 v90 M380,180 v90 M312,196 v58 M330,196 v58 M348,196 v58 M366,196 v58" />
        <F a={0.66} c={BLUE} d="M290,180 l48,-30 l48,30z" />
        <L a={0.66} dur={0.06} d="M338,150 v-26" />
        <g className="sj-idle-flag">
          <F a={0.7} c={RED} d="M338,124 h22 l-6,7 l6,7 h-22z" />
          <L a={0.68} dur={0.05} d="M338,124 h22 l-6,7 l6,7 h-22z" />
        </g>
        <T x={338} y={292} a={0.72} size={14} anchor="middle">University</T>
      </M>
      <Burst x={338} y={196} a={0.76} r={52} c={GREEN} />
    </>
  )
}

/* 04 — Language training: practice, speak, score. */
function Language() {
  return (
    <>
      <Ground birds={false} />
      {/* desk + laptop */}
      <L a={0.14} dur={0.1} d="M120,212 h170 M134,212 v58 M276,212 v58" />
      <M kind="rise" a={0.2}>
        <F a={0.24} c={SKY} d="M178,168 h62 v40 h-62z" />
        <L a={0.2} dur={0.08} d="M178,168 h62 v40 h-62z M168,212 l8,-4 h66 l8,4" />
        <T x={209} y={194} a={0.26} size={16} anchor="middle">ABC</T>
      </M>
      <Student x={96} y={270} a={0.02} phones moods={[['focused', 0.09], ['talking', 0.32], ['surprised', 0.66], ['excited', 0.78]]} />
      {/* sound waves from the headphones */}
      <g className="sj-fade" style={at(0.18, 0.08)}>
        {[0, 1].map((i) => (
          <g key={i} className="sj-idle-burst" style={{ transformOrigin: '96px 182px', transformBox: 'view-box', animationDelay: `${-i * 0.9}s` }}>
            <path d="M66,172 q-8,10 0,20 M126,172 q8,10 0,20" fill="none" stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {/* letters float up from the laptop */}
      <g className="sj-fade" style={at(0.3, 0.08)}>
        {[['A', 186], ['é', 206], ['ß', 226]].map(([ch, x], i) => (
          <g key={ch} className="sj-idle-floatup" style={{ animationDelay: `${-i}s` }}>
            <text className="sj-hand" x={x} y={162} fontSize="18" fill={BLUE}>{ch}</text>
          </g>
        ))}
      </g>
      {/* speech bubbles in different languages */}
      {[
        ['Hello', 56, 70, 0.32],
        ['Hola', 156, 48, 0.4],
        ['Bonjour', 250, 76, 0.48],
      ].map(([word, x, y, a], i) => (
        <M key={word} kind="pop" a={a}>
          <g className="sj-idle-bob" style={{ animationDelay: `${-i * 0.7}s` }}>
            <F a={a + 0.02} c={i === 1 ? YELLOW : PAPER} d={`M${x},${y} h${word.length * 11 + 24} v32 h-${word.length * 11 + 4} l-12,10 v-10 h-8z`} />
            <L a={a} dur={0.08} d={`M${x},${y} h${word.length * 11 + 24} v32 h-${word.length * 11 + 4} l-12,10 v-10 h-8z`} />
            <T x={x + 12} y={y + 23} a={a + 0.03} size={18}>{word}</T>
          </g>
        </M>
      ))}
      {/* score card */}
      <M kind="slide" a={0.6} dist="40px">
        <F a={0.62} c={PAPER} d="M300,140 h82 v62 h-82z" />
        <L a={0.6} dur={0.08} d="M300,140 h82 v62 h-82z" />
        <T x={341} y={160} a={0.63} size={15} anchor="middle">IELTS</T>
        <T x={341} y={192} a={0.7} size={28} c={GREEN} anchor="middle">8.0</T>
      </M>
      <M kind="pop" a={0.78}>
        <F a={0.78} c={YELLOW} d="M318,124 l4,8 l9,1 l-7,6 l2,9 l-8,-5 l-8,5 l2,-9 l-7,-6 l9,-1z M352,124 l4,8 l9,1 l-7,6 l2,9 l-8,-5 l-8,5 l2,-9 l-7,-6 l9,-1z" />
        <L a={0.78} dur={0.06} w={2} d="M318,124 l4,8 l9,1 l-7,6 l2,9 l-8,-5 l-8,5 l2,-9 l-7,-6 l9,-1z M352,124 l4,8 l9,1 l-7,6 l2,9 l-8,-5 l-8,5 l2,-9 l-7,-6 l9,-1z" />
      </M>
      <Burst x={341} y={176} a={0.82} r={50} c={GREEN} />
    </>
  )
}

/* 05 — Pre-departure: pack, tick the list, mark the date. */
function PreDeparture() {
  return (
    <>
      <Ground birds={false} />
      <Student x={58} y={270} a={0.02} moods={[['nervous', 0.09], ['focused', 0.3], ['happy', 0.7], ['excited', 0.86]]} />
      {/* wall clock counting down */}
      <M kind="pop" a={0.08}>
        <F a={0.1} c={PAPER} d="M150,96 a24,24 0 1,0 48,0 a24,24 0 1,0 -48,0" />
        <L a={0.08} dur={0.08} d="M150,96 a24,24 0 1,0 48,0 a24,24 0 1,0 -48,0 M174,76 v3 M174,113 v3 M154,96 h3 M191,96 h3" />
        <path d="M174,96 l8,6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <g className="sj-idle-tick" style={{ transformOrigin: '174px 96px', transformBox: 'view-box' }}>
          <path d="M174,96 v-17" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </M>
      {/* suitcase */}
      <M kind="rise" a={0.12}>
        <F a={0.16} c={BLUE} d="M110,196 h130 v70 h-130z" />
        <L a={0.12} dur={0.1} d="M110,196 h130 v70 h-130z M150,196 v-14 h50 v14 M110,220 h130" />
        <L a={0.18} dur={0.04} d="M124,266 v6 M226,266 v6" />
      </M>
      {[
        ['Passport', RED, 'M128,150 h26 v34 h-26z', 0.24],
        ['Jacket', YELLOW, 'M168,150 l10,-6 h14 l10,6 l-5,10 h-4 v24 h-16 v-24 h-4z', 0.34],
        ['Charger', PAPER, 'M214,154 h20 v26 h-20z M220,154 v-8 M228,154 v-8', 0.44],
      ].map(([name, color, d, a]) => (
        <M key={name} kind="drop" a={a} dist="-80px">
          <F a={a} c={color} d={d} />
          <L a={a} dur={0.06} d={d} />
        </M>
      ))}
      {/* checklist */}
      <M kind="slide" a={0.2} dist="40px">
        <F a={0.22} c={PAPER} d="M270,60 h104 v124 h-104z" />
        <L a={0.2} dur={0.1} d="M270,60 h104 v124 h-104z" />
        <T x={282} y={84} a={0.24} size={18}>Checklist</T>
        {['Passport', 'Tickets', 'Forex'].map((item, i) => (
          <g key={item}>
            <L a={0.26} dur={0.04} d={`M282,${100 + i * 26} h14 v14 h-14z`} />
            <T x={304} y={112 + i * 26} a={0.28} size={16}>{item}</T>
            <L a={0.3 + i * 0.14} dur={0.06} c={GREEN} w={3.5} d={`M284,${106 + i * 26} l5,6 l10,-13`} />
          </g>
        ))}
      </M>
      {/* luggage tag swinging */}
      <g className="sj-idle-swing">
        <L a={0.6} dur={0.05} d="M150,182 l-14,18" />
        <F a={0.62} c={YELLOW} d="M120,200 h26 v16 h-26z" />
        <L a={0.6} dur={0.05} d="M120,200 h26 v16 h-26z" />
      </g>
      {/* calendar with circled date */}
      <M kind="pop" a={0.72}>
        <F a={0.74} c={PAPER} d="M286,204 h60 v56 h-60z" />
        <F a={0.74} c={RED} d="M286,204 h60 v14 h-60z" />
        <L a={0.72} dur={0.08} d="M286,204 h60 v56 h-60z M286,218 h60" />
        <T x={316} y={248} a={0.76} size={24} anchor="middle">12</T>
        <L a={0.8} dur={0.08} c={RED} w={2.5} d="M300,236 q16,-14 32,0 q-4,20 -18,18 q-16,-2 -14,-18" />
      </M>
      {/* packed and ready: a plane sweeps across the sky */}
      <FlyingPlane a={0.86} path="M-50,70 C 60,20 160,64 250,30 S 400,10 460,26" dur="7s" s={0.55} trail />
      <T x={226} y={62} a={0.9} size={20} c={BLUE} anchor="middle" rotate={-4}>Ready to fly!</T>
    </>
  )
}

/* 06 — Post landing: touch down, get welcomed, settle in. */
function PostLanding() {
  return (
    <>
      <Ground />
      <M kind="pop" a={0.04}>
        <g className="sj-idle-spin" style={{ transformOrigin: '150px 70px', transformBox: 'view-box' }}>
          <path d="M150,42 v-8 M150,98 v8 M122,70 h-8 M178,70 h8 M130,50 l-6,-6 M170,50 l6,-6 M130,90 l-6,6 M170,90 l6,6" stroke={YELLOW} strokeWidth="3" strokeLinecap="round" />
        </g>
        <F a={0.06} c={YELLOW} d="M132,70 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0" />
        <L a={0.04} dur={0.08} d="M132,70 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0" />
      </M>
      {/* runway + plane landing */}
      <L a={0.06} dur={0.08} d="M20,258 h200 M40,264 h24 M90,264 h24 M140,264 h24" />
      {/* another flight departs in the background, on a loop */}
      <FlyingPlane a={0.2} path="M120,200 C 170,170 230,110 440,40" dur="6.5s" s={0.42} />
      {/* our plane glides down and touches the runway as you scroll */}
      <g className="sj-land" style={at(0.1, 0.4)}>
        <g className="sj-fade" style={at(0.1, 0.06)}>
          <g transform="translate(104 236)">
            <SketchPlane s={1.35} />
          </g>
        </g>
      </g>
      {/* touchdown puffs */}
      <g className="sj-fade" style={at(0.48, 0.06)}>
        {[0, 1, 2].map((i) => (
          <g key={i} className="sj-idle-smoke" style={{ animationDelay: `${-i * 0.8}s` }}>
            <circle cx={66 - i * 8} cy={252} r="4" fill="#d5dee8" />
          </g>
        ))}
      </g>
      {/* arrivals building */}
      <M kind="rise" a={0.3}>
        <F a={0.34} c={PAPER} d="M250,170 h120 v100 h-120z" />
        <F a={0.34} c={BLUE} d="M250,170 h120 v22 h-120z" />
        <L a={0.3} dur={0.1} d="M250,170 h120 v100 h-120z M250,192 h120 M290,270 v-46 h40 v46" />
        <T x={310} y={187} a={0.36} size={16} c="#fff" anchor="middle">ARRIVALS</T>
      </M>
      {/* our representative with a welcome board */}
      <M kind="pop" a={0.5}>
        <F a={0.52} c={GREEN} d="M300,108 h82 v36 h-82z" />
        <L a={0.5} dur={0.06} d="M300,108 h82 v36 h-82z M318,144 v20 M364,144 v20" />
        <T x={341} y={132} a={0.54} size={19} c="#fff" anchor="middle">Welcome!</T>
      </M>
      <Student x={222} y={270} a={0.6} wave moods={[['tired', 0.67], ['surprised', 0.74], ['happy', 0.8]]} />
      <M kind="pop" a={0.8}>
        <F a={0.8} c={YELLOW} d="M180,214 h22 v28 h-22z" />
        <L a={0.8} dur={0.05} d="M180,214 h22 v28 h-22z M186,214 v-6 h10 v6" />
      </M>
    </>
  )
}

/* 07 — Visa stamped, ticket booked, off we go. */
function Visa() {
  return (
    <>
      <Ground />
      <Student x={56} y={270} a={0.02} moods={[['nervous', 0.09], ['surprised', 0.34], ['excited', 0.46], ['proud', 0.76]]} />
      {/* passport */}
      <M kind="rise" a={0.12}>
        <F a={0.16} c="#2f4f86" d="M104,96 h96 v130 h-96z" />
        <L a={0.12} dur={0.1} d="M104,96 h96 v130 h-96z M152,140 m-22,0 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0 M130,140 h44 M152,118 q-12,22 0,44 q12,-22 0,-44" c={INK} />
        <T x={152} y={204} a={0.2} size={16} c="#fff" anchor="middle">PASSPORT</T>
      </M>
      {/* visa stamp thuds on */}
      <M kind="stamp" a={0.34} dur={0.1}>
        <g transform="rotate(-12 196 206)">
          <F a={0.34} c="#fff" o={0.85} d="M164,206 a32,32 0 1,0 64,0 a32,32 0 1,0 -64,0" />
          <L a={0.34} dur={0.06} c={RED} w={3.5} d="M164,206 a32,32 0 1,0 64,0 a32,32 0 1,0 -64,0 M170,206 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0" />
          <T x={196} y={212} a={0.36} size={18} c={RED} anchor="middle">VISA OK</T>
        </g>
      </M>
      <Burst x={196} y={206} a={0.42} r={40} c={RED} />
      {/* boarding pass */}
      <M kind="slide" a={0.5} dist="60px">
        <F a={0.52} c={PAPER} d="M236,74 h146 v80 h-146z" />
        <F a={0.52} c={BLUE} d="M236,74 h146 v20 h-146z" />
        <L a={0.5} dur={0.08} d="M236,74 h146 v80 h-146z M236,94 h146 M340,94 v60" />
        <T x={246} y={89} a={0.54} size={13} c="#fff">BOARDING PASS</T>
        <T x={246} y={126} a={0.56} size={22}>COK → LHR</T>
        <T x={246} y={146} a={0.58} size={14}>Seat 12A</T>
        <L a={0.58} dur={0.06} w={2} d="M350,104 v40 M356,104 v40 M364,104 v40 M372,104 v40" />
      </M>
      {/* route + plane on a continuous loop once drawn */}
      {/* origin + destination pins on the route */}
      <M kind="pop" a={0.62}>
        <F a={0.62} c={RED} d="M216,250 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0" />
        <T x={216} y={276} a={0.64} size={14} anchor="middle">COK</T>
        <F a={0.64} c={GREEN} d="M384,214 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0" />
        <T x={378} y={240} a={0.66} size={14} anchor="middle">LHR</T>
      </M>
      {/* booked route draws in, then the plane flies it with a flowing contrail */}
      <L a={0.62} dur={0.14} w={2.5} c="#9fb6cc" d="M216,250 Q300,170 384,214" />
      <FlyingPlane a={0.74} path="M216,250 Q300,170 384,214" dur="4.5s" s={0.55} />
      {/* and a second flight high above, through the clouds */}
      <FlyingPlane a={0.8} path="M-50,64 C 80,40 200,80 460,30" dur="9s" s={0.38} delay="-3s" />
    </>
  )
}

/* 08 — Accommodation: map the route from campus to a safe home. */
function Accommodation() {
  return (
    <>
      <Ground />
      {/* folded map */}
      <M kind="rise" a={0.08}>
        <F a={0.12} c="#eaf6ee" d="M120,90 l60,-14 l60,14 l60,-14 v150 l-60,14 l-60,-14 l-60,14z" />
        <L a={0.08} dur={0.12} d="M120,90 l60,-14 l60,14 l60,-14 v150 l-60,14 l-60,-14 l-60,14z M180,76 v150 M240,90 v150" />
      </M>
      {/* campus */}
      <M kind="pop" a={0.22}>
        <F a={0.24} c={BLUE} d="M138,132 l18,-12 l18,12z" />
        <L a={0.22} dur={0.06} d="M138,132 l18,-12 l18,12z M142,132 v24 h28 v-24 M150,156 v-12 h12 v12" />
        <T x={156} y={176} a={0.26} size={13} anchor="middle">Campus</T>
      </M>
      {/* route draws with scroll, then a little car drives it */}
      <L a={0.3} dur={0.25} w={3} c={RED} d="M172,150 q40,40 70,10 t40,30" />
      <g className="sj-fade" style={at(0.56, 0.08)}>
        <g>
          <animateMotion path="M172,150 q40,40 70,10 t40,30" dur="3.6s" repeatCount="indefinite" rotate="auto" />
          <rect x="-9" y="-6" width="18" height="9" rx="3" fill={BLUE} stroke={INK} strokeWidth="2" />
          <circle cx="-5" cy="4" r="2.6" fill={INK} />
          <circle cx="5" cy="4" r="2.6" fill={INK} />
        </g>
      </g>
      {/* home + pin */}
      <M kind="pop" a={0.5}>
        <F a={0.52} c={PAPER} d="M268,196 h34 v26 h-34z" />
        <F a={0.52} c={RED} d="M264,196 l21,-16 l21,16z" />
        <L a={0.5} dur={0.06} d="M264,196 l21,-16 l21,16z M268,196 v26 h34 v-26 M281,222 v-12 h8 v12 M296,188 v-10 h6 v14" />
        {[0, 1, 2].map((i) => (
          <g key={i} className="sj-idle-smoke" style={{ animationDelay: `${-i * 0.85}s` }}>
            <circle cx="299" cy="172" r="4" fill="#c8d5e2" />
          </g>
        ))}
        <g className="sj-idle-glow">
          <F a={0.6} c={YELLOW} d="M292,200 h7 v7 h-7z" />
        </g>
      </M>
      <M kind="drop" a={0.58} dist="-60px">
        <g className="sj-idle-bob">
          <F a={0.6} c={RED} d="M285,170 c-14,-16 -18,-20 -18,-30 a18,18 0 0,1 36,0 c0,10 -4,14 -18,30z" />
          <L a={0.58} dur={0.06} d="M285,170 c-14,-16 -18,-20 -18,-30 a18,18 0 0,1 36,0 c0,10 -4,14 -18,30z M285,140 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0" />
        </g>
      </M>
      <Student
        x={66}
        y={270}
        a={0.02}
        moods={[['confused', 0.09], ['thinking', 0.3], ['happy', 0.6], ['love', 0.8]]}
        hold={(
          <M kind="pop" a={0.78}>
            <L a={0.78} dur={0.06} c="#c08a1e" w={3.5} d="M24,-36 a6,6 0 1,0 0.1,0 M30,-36 h14 M40,-36 v6 M36,-36 v5" />
          </M>
        )}
      />
      <T x={330} y={262} a={0.82} size={20} c={GREEN} anchor="middle">Home sweet home</T>
      <Burst x={285} y={150} a={0.84} r={34} />
    </>
  )
}

/* 09 — Scholarship & loan: funding unlocked, graduation in sight. */
function Scholarship() {
  return (
    <>
      <Ground />
      {/* steps up */}
      <L a={0.06} dur={0.12} d="M110,270 v-30 h50 v-30 h50 v-30 h50 v90" />
      <F a={0.1} c={SKY} d="M110,270 v-30 h50 v-30 h50 v-30 h50 v90z" />
      {/* certificate */}
      <M kind="pop" a={0.2}>
        <F a={0.22} c={PAPER} d="M276,60 h100 v74 h-100z" />
        <L a={0.2} dur={0.08} d="M276,60 h100 v74 h-100z M290,96 h72 M290,110 h50" />
        <T x={326} y={84} a={0.24} size={16} anchor="middle">Scholarship</T>
        <F a={0.26} c={YELLOW} d="M356,122 a10,10 0 1,0 0.1,0z" />
        <L a={0.26} dur={0.04} d="M352,130 l-4,12 l8,-4 l8,4 l-4,-12" c={RED} />
      </M>
      {/* coins drop into the jar */}
      <M kind="rise" a={0.3}>
        <F a={0.34} c="#eef7ff" o={0.9} d="M300,190 h60 v70 q0,10 -10,10 h-40 q-10,0 -10,-10z" />
        <L a={0.3} dur={0.08} d="M300,190 h60 v70 q0,10 -10,10 h-40 q-10,0 -10,-10z M296,190 h68" />
        <F a={0.4} c={YELLOW} d="M306,244 h48 v20 h-48z" />
        <F a={0.5} c={YELLOW} d="M306,226 h48 v18 h-48z" />
        <T x={330} y={258} a={0.42} size={18} anchor="middle">$</T>
      </M>
      <g className="sj-fade" style={at(0.55, 0.1)}>
        <g className="sj-idle-coin">
          <F a={0.55} c={YELLOW} d="M322,140 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0" />
          <L a={0.55} dur={0.04} d="M322,140 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0" />
        </g>
      </g>
      {/* student climbs to the top step and gets the cap */}
      <g className="sj-climb" style={at(0.1, 0.45)}>
        <Student x={130} y={240} a={0.02} cap moods={[['focused', 0.09], ['surprised', 0.52], ['proud', 0.62], ['excited', 0.84]]} />
      </g>
      <M kind="pop" a={0.86}>
        <L a={0.86} dur={0.06} c={YELLOW} w={3} d="M186,80 l6,-10 M206,74 v-12 M226,80 l-6,-10 M238,98 h12 M174,98 h-12" />
      </M>
      <Confetti a={0.84} x0={110} x1={380} />
    </>
  )
}

const SCENES = {
  counselling: Counselling,
  verification: Verification,
  documentation: Documentation,
  language: Language,
  predeparture: PreDeparture,
  postlanding: PostLanding,
  visa: Visa,
  accommodation: Accommodation,
  scholarship: Scholarship,
}

export function SketchJourney({ id, title }) {
  const filterId = `sj-rough-${useId().replace(/:/g, '')}`
  const Scene = SCENES[id]
  if (!Scene) return null
  return (
    <svg className="sj" viewBox="0 0 400 300" role="img" aria-label={title}>
      <defs>
        {/* Static pencil wobble: hand-drawn feel without the old jitter. */}
        <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        <Scene />
      </g>
    </svg>
  )
}
