import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Exploded from './Exploded.jsx'
import Waitlist from './Waitlist.jsx'

const BUILD_LOG_URL = 'https://ahsonengineers.com/projects/betterkey/'
const INSTAGRAM_URL = 'https://instagram.com/ahsonmade'
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Nav() {
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  const toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!header.current.contains(e.target)) setOpen(false) }
    const escape = (e) => { if (e.key === 'Escape') { setOpen(false); toggle.current.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <header className="nav" ref={header}>
      <a href="#top" className="brand" aria-label="theBetterKey home">thebetterkey</a>
      <nav aria-label="Main">
        <div className={`nav-links ${open ? 'is-open' : ''}`} id="nav-links" onClick={() => setOpen(false)}>
          <a className="nav-link" href="#inside">Inside</a>
          <a className="nav-link" href="#try">Try it</a>
          <a className="nav-link" href="#build">The build</a>
        </div>
        <a className="pill" href="#waitlist" onClick={() => setOpen(false)}>Join waitlist</a>
        <button type="button" className="nav-toggle" ref={toggle} aria-expanded={open} aria-controls="nav-links" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={24} /> : <Menu size={24} />}</button>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media="(max-width: 900px)" srcSet="./render/hero-tall-720.webp?v=3 720w, ./render/hero-tall-1080.webp?v=3 1080w" sizes="100vw" />
        <img src="./render/hero-2400.webp?v=3" srcSet="./render/hero-1400.webp?v=3 1400w, ./render/hero-2400.webp?v=3 2400w" sizes="100vw" width="2400" height="1350" fetchPriority="high" alt="The white BetterKey unit mounted over the deadbolt on the inside of a charcoal front door. A house key wearing the white two-button BetterKey fob hangs from the handle. The street outside shows through the window beside the door." />
      </picture>
      <div className="hero-copy">
        <h1><span>Your key.</span> <span>Now with a button.</span></h1>
        <p>BetterKey mounts over the inside of the deadbolt you already have. Press the button on your key and it turns the lock for you. No app. No internet.</p>
        <div className="actions">
          <a className="pill pill-light" href="#waitlist">Join the waitlist</a>
          <a className="pill pill-ghost" href="#try">Try the button</a>
        </div>
      </div>
      <small>V11 design, rendered from our CAD</small>
    </section>
  )
}

function Proof() {
  return (
    <section className="proof">
      <video controls playsInline preload="none" poster="./build/betterkey-v1-door-poster.jpg" width="720" height="1280" aria-label="The green V1 prototype on a wooden test rig, with its electronics on the bench below">
        <source src="./build/betterkey-v1-door.mp4" type="video/mp4" />
      </video>
      <div>
        <h2>The first one was big, green and it worked.</h2>
        <p className="lede">This is V1 on a test rig, turning a real deadbolt from a button press. Everything since has been about making that small enough to live on your door.</p>
        <a className="more" href="#build">See every version</a>
      </div>
    </section>
  )
}

const BOLT = [0, 2, 4, 6, 8, 10, 12]

// The door photo shows the bolt pulled in. The bolt itself is a cutout on top, one CAD-rendered frame at a time.
const STEPS = 12 // a quarter turn, 7.5 degrees at a time
const BOX = Array.from({ length: 48 }, (_, i) => i)
const wrap = (n) => ((n % 48) + 48) % 48

// One bolt, two ways to move it. The key's motor moves the bolt and leaves the box still.
// Turning by hand moves the bolt and the whole box, so the box keeps its own angle.
function Demo() {
  const [{ pos, box }, setLock] = useState({ pos: 0, box: 0 })
  const [goal, setGoal] = useState({ to: 0, by: 'motor' })
  const [pressed, setPressed] = useState(null)
  const [touched, setTouched] = useState(false)
  const [tried, setTried] = useState(false)
  useEffect(() => {
    if (pos === goal.to) return
    const id = setTimeout(() => setLock((l) => {
      const step = reducedMotion() ? goal.to - l.pos : Math.sign(goal.to - l.pos)
      return { pos: l.pos + step, box: goal.by === 'hand' ? l.box + step : l.box }
    }), goal.by === 'hand' ? 14 : 34)
    return () => clearTimeout(id)
  }, [pos, goal])
  const press = (which) => {
    setTouched(true)
    setTried(true)
    setPressed(which)
    setTimeout(() => setPressed(null), 180)
    setGoal({ to: which === 'lock' ? 0 : STEPS, by: 'motor' })
  }
  const settle = () => setGoal((g) => g.by === 'hand' ? { to: g.to < STEPS / 2 ? 0 : STEPS, by: 'hand' } : g)
  const bolt = Math.round(pos / 2)
  const state = pos === 0 ? 'Locked' : pos === STEPS ? 'Unlocked' : 'Turning'
  return (
    <section className="demo" id="try" onPointerEnter={() => setTouched(true)}>
      <div className="demo-panel">
        <h2>Go on, press it.</h2>
        <p>On your key, the long button unlocks and the short one locks. From inside, you can also turn the whole box by hand.</p>
      </div>
      <div className="demo-scene">
        <div className="demo-crop"><div className="demo-photo">
          <img className="demo-door" src="./render/door-1600.webp?v=3" srcSet="./render/door-1000.webp?v=3 1000w, ./render/door-1600.webp?v=3 1600w" sizes="(max-width: 900px) 200vw, 100vw" width="1600" height="1000" loading="lazy" alt="An open charcoal door seen from inside the house, with the front path and street beyond it. The BetterKey unit sits above the handle and the deadbolt sticks out of the door edge." />
          <div className="demo-box" aria-hidden="true">
            {BOX.filter((n) => touched || n <= STEPS).map((n) => <img key={n} src={`./render/box-${String(n).padStart(2, '0')}.webp?v=3`} alt="" style={{ opacity: n === wrap(box) ? 1 : 0 }} />)}
          </div>
          <div className="demo-bolt" aria-hidden="true">
            {BOLT.map((n, i) => <img key={n} src={`./render/bolt-${i}.webp?v=3`} alt="" style={{ opacity: i === bolt ? 1 : 0 }} />)}
          </div>
          <span className="demo-state sr" role="status">{state}</span>
        </div></div>
        <div className="fob-layer">
          <div className={`fob ${tried ? '' : 'is-untried'} ${pressed ? `press-${pressed}` : ''}`} id="fob">
            {[null, 'unlock', 'lock'].map((s, i) => <img key={i} src={`./render/fob-${i}.webp?v=3`} width="560" height="1120" alt="" style={{ opacity: s === pressed ? 1 : 0 }} />)}
            <button type="button" className="fob-unlock" onClick={() => press('unlock')}><span className="sr">Unlock</span></button>
            <button type="button" className="fob-lock" onClick={() => press('lock')}><span className="sr">Lock</span></button>
          </div>
        </div>
      </div>
      <label className="turn" style={{ '--p': pos / STEPS, '--a': `${box * 7.5}deg` }}>
        <span className="turn-fill" />
        <span className="turn-text">Turn by hand</span>
        <span className="turn-knob"><i /></span>
        <input type="range" min="0" max={STEPS} value={goal.to} aria-label="Turn BetterKey by hand" aria-valuetext={`${Math.round(goal.to * 7.5)} degrees, ${goal.to === STEPS ? 'unlocked' : goal.to === 0 ? 'locked' : 'part way'}`}
          onFocus={() => setTouched(true)} onChange={(e) => { setTouched(true); setGoal({ to: +e.target.value, by: 'hand' }) }} onPointerUp={settle} onPointerCancel={settle} />
      </label>
      <small>Simulation. V11 design, rendered from our CAD.</small>
    </section>
  )
}

function Manual() {
  return (
    <section className="manual" id="manual">
      <div className="manual-copy">
        <h2>Your key still works like a key.</h2>
        <p>Same key, same keyhole. BetterKey stays still on the other side of the door.</p>
        <small>V11 design, rendered from our CAD</small>
      </div>
      <div className="manual-media"><img src="./render/key-sides.webp?v=3" width="1200" height="900" loading="lazy" alt="The door seen edge-on. BetterKey is on the inside, facing the hallway. A key wearing the BetterKey fob goes into the original keyhole on the street side." /><span className="side side-in">Inside</span><span className="side side-out">Outside</span></div>
    </section>
  )
}

function Without() {
  return (
    <section className="without">
      <h2>Your front door doesn’t need a login.</h2>
      <ul>{['App', 'Account', 'Wi-Fi', 'Cloud', 'Subscription'].map((x) => <li key={x}><span className="sr-only">No </span><s>{x}</s></li>)}</ul>
      <p>The button talks straight to the lock. There is nothing to sign in to, and nothing to pay every month to open your own door.</p>
    </section>
  )
}

const versions = [
  {
    name: 'V1', kind: 'Working prototype', src: './build/betterkey-v1-v4-800.jpg', full: './build/betterkey-v1-v4-1500.jpg', width: 1500, height: 1000, pos: '100% 40%', className: 'crop-v1',
    alt: 'The large green V1 enclosure with raised Better Key lettering',
    title: 'Prove it moves.', copy: 'Big on purpose. It only had to show that one press could turn a real deadbolt.',
  },
  {
    name: 'V4', kind: 'Printed enclosure', src: './build/betterkey-v1-v4-800.jpg', full: './build/betterkey-v1-v4-1500.jpg', width: 1500, height: 1000,
    alt: 'The small white V4 enclosure next to the much larger green V1 on a notebook',
    title: 'Shrink it.', copy: 'V4 in white, next to V1. The logo moved into the surface and most of the bulk went away.',
  },
  {
    name: 'In between', kind: 'Printed parts', src: './build/betterkey-prints-800.jpg', full: './build/betterkey-prints-1320.jpg', width: 1320, height: 700,
    alt: 'Navy, orange, green and white printed enclosures on a desk with a gear motor, battery pack and calipers',
    title: 'Print it, measure it, print it again.', copy: 'Each one answered a question the screen couldn’t: does the lid slide, does the motor fit, can you get the batteries out.',
  },
  {
    name: 'V4A3', kind: 'CAD', src: './build/betterkey-cad-800.jpg', full: './build/betterkey-cad-1440.jpg', width: 1440, height: 900,
    alt: 'CAD model of the V4A3 enclosure with two batteries under a sliding lid',
    title: 'Make room for batteries.', copy: 'Two CR123A cells under a sliding lid, with the electronics behind their own cover.',
  },
]

const latest = {
  name: 'V11', kind: 'CAD', src: './build/betterkey-v11-800.jpg', full: './build/betterkey-v11-1640.jpg', width: 1640, height: 1093,
  alt: 'The V11 lock pulled apart: door plate, latch, bearing, hub, notched disc, housing, motor, circuit board, batteries, cover and lid',
  title: 'Make it turn properly.', copy: 'A real bearing, a notched disc that clicks into place, and one latch to take the box off the door.',
}

const status = [
  ['Done', 'A motor turning a real deadbolt', 'V1, on the test rig'],
  ['Done', 'Printed enclosures', 'V1 through V4'],
  ['Designed', 'V11 enclosure and the fob for your key', 'In CAD'],
  ['Designed', 'Circuit boards for the lock and the key', 'Laid out, not made yet'],
  ['Next', 'Firmware, radio range, battery life and security', 'To be built and tested'],
  ['Not set', 'Which deadbolts fit, price and ship date', 'The waitlist hears first'],
]

function Version({ v, onZoom }) {
  return (
    <li>
      <div className="version-name"><h3>{v.name}</h3><span>{v.kind}</span></div>
      <button type="button" className={v.className} onClick={() => onZoom(v)} aria-label={`Enlarge: ${v.alt}`}>
        <img src={v.src} srcSet={`${v.src} 800w, ${v.full} ${v.width}w`} sizes="(max-width: 860px) 84vw, 55vw" width={v.width} height={v.height} alt="" loading="lazy" decoding="async" />
      </button>
      <div className="version-copy"><h4>{v.title}</h4><p>{v.copy}</p></div>
    </li>
  )
}

function Build() {
  const dialogRef = useRef(null)
  const [zoomed, setZoomed] = useState(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (zoomed && !dialog.open) dialog.showModal()
    if (!zoomed && dialog.open) dialog.close()
  }, [zoomed])
  return (
    <section className="build" id="build">
      <div className="build-head">
        <h2>How it got smaller.</h2>
        <p className="lede">Designed, printed, broken and rebuilt on one desk in Santa Cruz.</p>
      </div>
      <ol className="versions">
        {versions.map((v) => <Version key={v.name} v={v} onZoom={setZoomed} />)}
        <li className="version-now">
          <div className="version-name"><h3>V6</h3><span>CAD and board layout</span></div>
          <div className="boards">
            <img className="board-lock" src="./render/board-lock.webp?v=3" width="900" height="900" alt="The U-shaped circuit board for the lock unit, rendered from its layout file" loading="lazy" />
            <img className="board-key" src="./render/board-key.webp?v=3" width="400" height="690" alt="The small circuit board for the key, rendered from its layout file" loading="lazy" />
          </div>
          <div className="version-copy"><h4>Give it its own electronics.</h4><p>One board wraps around the motor. The other is small enough to sit on your key. Shown at the same scale.</p></div>
        </li>
        <Version v={latest} onZoom={setZoomed} />
      </ol>
      <div className="status">
        <h2>Where it stands</h2>
        <dl>{status.map(([state, what, note]) => <div key={what}><dt>{what}</dt><dd className={`state state-${state.toLowerCase().replace(' ', '-')}`}>{state}</dd><dd>{note}</dd></div>)}</dl>
        <div className="actions">
          <a className="pill" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Follow the build</a>
          <a className="more" href={BUILD_LOG_URL} target="_blank" rel="noreferrer">Full build log <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <dialog className="lightbox" ref={dialogRef} aria-label="Enlarged photo" onClose={() => setZoomed(null)} onClick={(e) => { if (e.target === e.currentTarget) setZoomed(null) }}>
        {zoomed && <figure><img src={zoomed.full} alt={zoomed.alt} /><figcaption>{zoomed.alt}</figcaption></figure>}
        <button type="button" className="lightbox-close" onClick={() => setZoomed(null)} aria-label="Close photo"><X size={20} /></button>
      </dialog>
    </section>
  )
}

function Footer() {
  return <footer><a href="#top" className="brand">thebetterkey</a><span>Built in Santa Cruz, CA</span><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a><span>© {new Date().getFullYear()}</span></footer>
}

export default function App() {
  return <><Nav /><main><Hero /><Exploded /><Demo /><Manual /><Proof /><Without /><Build /><Waitlist /></main><Footer /></>
}
