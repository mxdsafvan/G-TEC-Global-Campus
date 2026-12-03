/* Hand-drawn "sketchy" animations, one scene per service.
   Each scene = SVG markup string. Lines draw themselves, then idle motion loops. */

const P = (d, n = 0, c = "") => `<path class="s d${n} ${c}" pathLength="1" d="${d}"/>`;
const Fl = (d, c, n = 0) => `<path class="f f${n} ${c}" d="${d}"/>`;
const T = (x, y, t, n = 0, z = 22, c = "") => `<text class="t f f${n} ${c}" x="${x}" y="${y}" font-size="${z}">${t}</text>`;
const G = (c, ...a) => `<g class="${c}">${a.join("")}</g>`;
const S = (...a) => `<g filter="url(#rough)">${a.join("")}</g>`;
const O = (x, y, r, n = 0, c = "") => P(`M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`, n, c);
const R = (x, y, w, h, n = 0, c = "") => P(`M${x},${y}h${w}v${h}h${-w}z`, n, c);
const H = (x, y, n = 0) => O(x, y, 14, n) + P(`M${x},${y + 14}v42M${x - 22},${y + 36}l22,-10l22,10M${x},${y + 56}l-16,38M${x},${y + 56}l16,38`, n);
const B = (x, y, w, s, n = 0) => P(`M${x},${y}h${w}v34h${-w + 24}l-12,12v-12h-12z`, n) + T(x + 10, y + 25, s, n, 20);

export const DEFS = `<defs><filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="1" result="n"><animate attributeName="seed" values="1;4;7;2" dur=".9s" repeatCount="indefinite" calcMode="discrete"/></feTurbulence>
<feDisplacementMap in="SourceGraphic" in2="n" scale="3.5"/></filter></defs>`;

let kf = "";
for (let n = 0; n <= 6; n++) {
  const a = n * 9, b = a + 9;
  kf += `@keyframes dr${n}{0%,${a}%{stroke-dashoffset:1;opacity:1}${b}%,90%{stroke-dashoffset:0;opacity:1}96%,100%{stroke-dashoffset:1;opacity:0}}`;
  kf += `@keyframes fi${n}{0%,${a}%{opacity:0}${b}%,90%{opacity:1}96%,100%{opacity:0}}`;
  kf += `.d${n}{animation-name:dr${n}}.f${n}{animation-name:fi${n}}`;
}

export const CSS = `@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap');
.sk{--ink:#1e293b;width:100%;height:auto;display:block}
@media (prefers-color-scheme:dark){.sk{--ink:#e2e8f0}}
.s{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;animation:dr0 9s infinite both}
.f{opacity:0;animation:fi0 9s infinite both}
${kf}
.s.dash{stroke-dasharray:6 9;animation-name:fi3}
.t{fill:var(--ink);font-family:Caveat,'Comic Sans MS','Segoe Print',cursive;font-weight:700}
.bl{fill:rgba(96,165,250,.38)}.yl{fill:rgba(250,204,21,.5)}.rd{fill:rgba(248,113,113,.45)}
.gs{stroke:#16a34a;stroke-width:4}.bs{stroke:#2563eb}.rs{stroke:#dc2626}.rt{fill:#dc2626}
.plane{fill:none;stroke:var(--ink);stroke-width:3;stroke-linejoin:round}
.bob,.swing,.sweep,.wiggle,.fly,.pulse,.spinx,.land,.wave,.thud,.fall,.blink{transform-box:fill-box;transform-origin:center}
.bob{animation:bob 2.6s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-9px)}}
.b2{animation-delay:-.6s}.b3{animation-delay:-1.2s}.b4{animation-delay:-1.8s}
.swing{transform-origin:50% 0;animation:swing 2s ease-in-out infinite alternate}
@keyframes swing{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
.sweep{animation:sweep 3.2s ease-in-out infinite alternate}@keyframes sweep{to{transform:translateX(120px)}}
.wiggle{animation:wig .5s ease-in-out infinite alternate}
@keyframes wig{from{transform:translate(-4px,2px) rotate(-3deg)}to{transform:translate(6px,-2px) rotate(3deg)}}
.fly{animation:fly 3s ease-in-out infinite alternate}@keyframes fly{to{transform:translate(18px,-16px)}}
.pulse{animation:pulse 1.6s ease-in-out infinite}@keyframes pulse{50%{transform:scale(1.1)}}
.spinx{animation:spinx 3s ease-in-out infinite alternate}@keyframes spinx{from{transform:scaleX(.12)}to{transform:scaleX(1)}}
.land{animation:land 5.5s ease-in infinite}
@keyframes land{0%{transform:translate(0,0);opacity:1}85%{transform:translate(60px,170px) rotate(6deg);opacity:1}95%,100%{transform:translate(60px,170px);opacity:0}}
.wave{transform-origin:0 100%;animation:wave .7s ease-in-out infinite alternate}
@keyframes wave{from{transform:rotate(-18deg)}to{transform:rotate(14deg)}}
.thud{animation:thud 2.4s ease-in infinite}
@keyframes thud{0%,55%{transform:translateY(-26px);opacity:0}68%,100%{transform:translateY(0);opacity:1}}
.fall{animation:fall 2.4s ease-in infinite}
@keyframes fall{0%{transform:translateY(-30px);opacity:0}25%{opacity:1}80%{transform:translateY(50px);opacity:1}100%{transform:translateY(50px);opacity:0}}
.blink{animation:blink 2.6s infinite}@keyframes blink{0%,40%,60%,100%{opacity:1}45%,55%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.sk *{animation:none!important;opacity:1!important;stroke-dashoffset:0!important}}`;

const counselling = S(
  P("M20,236h360"), H(80, 140, 0), H(200, 140, 1),
  B(60, 40, 130, "Which path?", 2),
  Fl("M184,66a16,16 0 1,0 32,0a16,16 0 1,0 -32,0", "yl", 3),
  G("pulse", O(200, 66, 16, 3), P("M193,84h14M195,91h10", 3), P("M200,40v-10M178,50l-8,-6M222,50l8,-6", 3)),
  P("M332,90v146", 1),
  P("M300,98h62l12,12l-12,12h-62z", 2), T(310, 118, "IT", 2, 18),
  Fl("M300,138h62l12,12l-12,12h-62z", "yl", 3), P("M300,138h62l12,12l-12,12h-62z", 3), T(310, 158, "MED", 3, 18),
  P("M300,178h62l12,12l-12,12h-62z", 4), T(310, 198, "BIZ", 4, 18),
  P("M376,146l6,9l14,-18", 5, "gs")
);

const verification = S(
  Fl("M40,60h220v26h-220z", "bl", 1), R(40, 60, 220, 140, 0), T(52, 80, "STUDENT ID", 1, 18),
  O(100, 132, 20, 1), P("M70,186q30,-34 60,0", 1), P("M150,112h90M150,136h90M150,160h60", 2),
  G("sweep", O(110, 150, 30, 3), P("M131,171l34,34", 3, "bs")),
  P("M290,110l20,24l42,-52", 4, "gs"),
  `<g transform="rotate(-12 320 235)">` + G("pulse", R(250, 208, 140, 54, 5, "rs"), T(262, 245, "VERIFIED", 5, 30, "rt")) + `</g>`
);

const documentation = S(
  P("M80,56h150l30,30v184h-180z"), P("M230,56v30h30", 1), T(96, 86, "Application", 1, 20),
  ...[0, 1, 2, 3].map((i) => R(96, 112 + i * 36, 16, 16, 1 + i) + P(`M122,${124 + i * 36}h100`, 1 + i) + P(`M99,${121 + i * 36}l5,6l10,-12`, 2 + i, "gs")),
  G("wiggle", P("M262,210l36,-56l14,9l-36,56l-18,10z", 3), P("M272,224l-6,10", 3)),
  G("fly", P("M296,100l74,-34l-24,76l-18,-26z", 5), P("M328,116l18,-34", 5))
);

const language = S(
  O(200, 155, 64), G("spinx", P("M200,91a28,64 0 1,0 0,128a28,64 0 1,0 0,-128", 1)), P("M136,155h128", 1),
  P("M146,120q54,16 108,0M146,190q54,-16 108,0", 2),
  G("bob", B(20, 20, 100, "Hello", 2)), G("bob b2", B(270, 20, 100, "Hola", 3)),
  G("bob b3", B(20, 222, 100, "Hallo", 4)), G("bob b4", B(260, 222, 120, "Bonjour", 5))
);

const predeparture = S(
  P("M20,266h360"),
  G("bob", R(72, 92, 38, 50, 3), O(91, 112, 9, 3), P("M80,132h22", 3)),
  Fl("M60,184h160v62h-160z", "bl", 2), R(60, 142, 160, 104, 0), P("M60,184h160", 1), P("M112,142v-24h56v24", 1),
  P("M88,196v30M192,196v30", 2), O(86, 256, 9, 1), O(194, 256, 9, 1),
  R(250, 50, 130, 190, 2), T(264, 80, "Checklist", 2, 20),
  R(262, 108, 14, 14, 3), T(282, 122, "Passport", 3, 18), P("M264,115l4,6l9,-11", 4, "gs"),
  R(262, 148, 14, 14, 4), T(282, 162, "Tickets", 4, 18), P("M264,155l4,6l9,-11", 5, "gs"),
  R(262, 188, 14, 14, 5), T(282, 202, "Forex", 5, 18), P("M264,195l4,6l9,-11", 6, "gs")
);

const postlanding = S(
  P("M10,262h380"), P("M30,276h30M90,276h30M150,276h30M210,276h30", 1),
  P("M190,262v-80h110v80", 1), P("M180,182l65,-34l65,34z", 1), P("M210,262v-70M240,262v-70M270,262v-70", 2),
  G("land", P("M10,62h76q24,0 24,9q0,9 -24,9h-76z", 2), P("M44,62l-16,-26h14l28,26", 2), P("M14,62l-8,-16h12l12,16", 2), P("M30,71h8M48,71h8M66,71h8", 2)),
  H(350, 168, 3), G("wave", P("M350,194l22,-30", 3)),
  R(312, 236, 28, 26, 4), P("M319,236v-8h14v8", 4),
  B(290, 98, 100, "Welcome!", 5)
);

const visa = S(
  Fl("M30,60h130v180h-130z", "bl", 1), R(30, 60, 130, 180, 0),
  O(95, 120, 24, 1), P("M71,120h48M95,96v48", 1), T(52, 190, "PASSPORT", 2, 18),
  G("thud", O(138, 214, 32, 4, "rs"), O(138, 214, 25, 4, "rs"), T(118, 221, "VISA", 4, 20, "rt")),
  R(200, 56, 180, 96, 2), P("M320,56v96", 2), P("M336,76v52M344,76v52M353,76v52M364,76v52", 3),
  T(212, 92, "BOARDING", 3, 18), T(212, 126, "Seat 12A", 3, 20),
  P("M190,250q90,-90 190,-30", 3, "dash"),
  `<g><animateMotion path="M190,250q90,-90 190,-30" dur="3.5s" repeatCount="indefinite" rotate="auto"/><path class="plane" d="M-14,0h26M-2,-10l14,10l-14,10z"/></g>`
);

const accommodation = S(
  P("M20,240h360"),
  R(60, 150, 130, 90, 0), P("M45,152l80,-62l80,62", 1), P("M165,112v-34h18v50", 1), R(104, 186, 30, 54, 2),
  R(150, 170, 28, 28, 2), P("M164,170v28M150,184h28", 2), G("blink", Fl("M150,170h28v28h-28z", "yl", 2)),
  G("bob", Fl("M125,82c-20,-22 -24,-26 -24,-38a24,24 0 0,1 48,0c0,12 -4,16 -24,38z", "rd", 3), P("M125,82c-20,-22 -24,-26 -24,-38a24,24 0 0,1 48,0c0,12 -4,16 -24,38z", 3), O(125, 44, 8, 3)),
  R(230, 130, 110, 110, 3),
  P("M244,148h20v20h-20zM276,148h20v20h-20zM308,148h20v20h-20zM244,184h20v20h-20zM276,184h20v20h-20zM308,184h20v20h-20z", 4),
  P("M276,240v-22h20v22", 4),
  G("swing", O(300, 50, 14, 5), P("M300,64v62M300,126h14M300,110h10", 5))
);

const scholarship = S(
  T(40, 44, "Scholarship!", 1, 26),
  Fl("M50,110l70,-28l70,28l-70,28z", "bl", 1), P("M50,110l70,-28l70,28l-70,28z"), P("M78,124v28q42,22 84,0v-28", 1),
  G("swing", P("M190,110v38", 2), O(190, 154, 6, 2)),
  R(50, 176, 120, 80, 2), T(62, 204, "Loan", 2, 20), P("M64,226h90M64,242h60", 3), P("M120,196l10,12l22,-26", 4, "gs"),
  ...[0, 1, 2, 3].map((i) => { const y = 236 - i * 22; return P(`M250,${y}a40,12 0 1,0 80,0a40,12 0 1,0 -80,0M250,${y}v14a40,12 0 0,0 80,0v-14`, 3 + i); }),
  G("fall", O(290, 80, 18, 5), T(284, 87, "$", 5, 22))
);

export const SCENES = [
  { id: "counselling", title: "Personalized Counselling & Course Selection", svg: counselling },
  { id: "verification", title: "Profile Verification", svg: verification },
  { id: "documentation", title: "Documentation & Application", svg: documentation },
  { id: "language", title: "Language Training Assistance", svg: language },
  { id: "predeparture", title: "Pre Departure Guidance", svg: predeparture },
  { id: "postlanding", title: "Post Landing Services", svg: postlanding },
  { id: "visa", title: "Visa Processing & Flight Ticket Booking", svg: visa },
  { id: "accommodation", title: "Accommodation Assistance", svg: accommodation },
  { id: "scholarship", title: "Scholarship & Loan Assistance", svg: scholarship },
];
