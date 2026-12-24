import { ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Exploded from './Exploded.jsx'
import Waitlist from './Waitlist.jsx'

const BUILD_LOG_URL = 'https://ahsonengineers.com/projects/betterkey/'
const INSTAGRAM_URL = 'https://instagram.com/ahsonmade'
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="brand" aria-label="theBetterKey home">thebetterkey</a>
      <nav aria-label="Main">
        <a className="nav-link" href="#try">Try it</a>
        <a className="nav-link" href="#inside">Inside</a>
        <a className="nav-link" href="#build">The build</a>
        <a className="pill" href="#waitlist">Join waitlist</a>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media="(max-width: 900px)" srcSet="./render/hero-tall-720.webp 720w, ./render/hero-tall-1080.webp 1080w" sizes="100vw" />
        <img src="./render/hero-2400.webp" srcSet="./render/hero-1400.webp 1400w, ./render/hero-2400.webp 2400w" sizes="100vw" width="2400" height="1350" fetchPriority="high" alt="The white BetterKey unit mounted over the deadbolt on the inside of a charcoal front door. A house key wearing the BetterKey fob, with one orange and one black button, hangs from the handle." />
      </picture>
      <div className="hero-copy">
        <h1><span>Your key.</span> <span>Now with a button.</span></h1>
        <p>BetterKey mounts over the inside of the deadbolt you already have. Press the button on your key and it turns the lock for you. No app. No internet.</p>
        <div className="actions">
          <a className="pill pill-light" href="#waitlist">Join the waitlist</a>
          <a className="pill pill-ghost" href="#try">Try the button</a>
        </div>
      </div>
      <small>V6 design, rendered from our CAD</small>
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

// The door photo is one still. Only the strip around the bolt changes, one CAD-rendered frame at a time.
function Demo() {
  const [locked, setLocked] = useState(true)
  const [frame, setFrame] = useState(0)
  const [pressed, setPressed] = useState(null)
  const target = locked ? 0 : BOLT.length - 1
  useEffect(() => {
    if (frame === target) return
    const id = setTimeout(() => setFrame(reducedMotion() ? target : frame + Math.sign(target - frame)), 65)
    return () => clearTimeout(id)
  }, [frame, target])
  const press = (which) => {
    setPressed(which)
    setTimeout(() => setPressed(null), 180)
    setLocked(which === 'lock')
  }
  return (
    <section className="demo" id="try">
      <div className="demo-scene">
        <img className="demo-door" src="./render/door-1600.webp" srcSet="./render/door-1000.webp 1000w, ./render/door-1600.webp 1600w" sizes="(max-width: 900px) 190vw, 100vw" width="1600" height="1000" loading="lazy" alt="An open charcoal door seen from inside the house, with the front path and street beyond it. The BetterKey unit sits above the handle and the deadbolt sticks out of the door edge." />
        <div className="demo-bolt" aria-hidden="true">
          {BOLT.map((n, i) => <img key={n} src={`./render/bolt-${i}.webp`} alt="" loading="lazy" style={{ opacity: i === frame ? 1 : 0 }} />)}
        </div>
        <span className="demo-state" role="status">{locked ? 'Locked' : 'Unlocked'}</span>
      </div>
      <div className="demo-panel">
        <h2>Go on, press it.</h2>
        <p>Orange unlocks. Black locks. The motor does the turning, so there is nothing to grip or twist.</p>
        <div className="fob">
          {[null, 'unlock', 'lock'].map((s, i) => <img key={i} src={`./render/fob-${i}.webp`} width="560" height="1120" alt="" loading={i ? 'lazy' : 'eager'} style={{ opacity: s === pressed ? 1 : 0 }} />)}
          <button type="button" className="fob-unlock" aria-pressed={!locked} onClick={() => press('unlock')}><span>Unlock</span></button>
          <button type="button" className="fob-lock" aria-pressed={locked} onClick={() => press('lock')}><span>Lock</span></button>
        </div>
      </div>
      <small>Simulation. V6 design, rendered from our CAD.</small>
    </section>
  )
}

const TURN = Array.from({ length: 13 }, (_, i) => i)

function Manual() {
  const [turn, setTurn] = useState(0)
  return (
    <section className="manual" id="manual">
      <div className="manual-head">
        <h2>The button is a shortcut. Your hands still work.</h2>
        <p>If you never press it, the door is still just a door.</p>
      </div>
      <figure>
        <div className="manual-media">
          {TURN.map((n) => <img key={n} src={`./render/turn-${String(n).padStart(2, '0')}.webp`} width="1200" height="750" loading="lazy" alt={n === turn ? `The BetterKey unit turned ${Math.round(n * 7.5)} degrees on its mount` : ''} aria-hidden={n !== turn} style={{ opacity: n === turn ? 1 : 0 }} />)}
        </div>
        <figcaption>
          <h3>Inside, turn the whole box.</h3>
          <p>A quarter turn by hand slides the bolt.</p>
          <label className="turn"><span>Drag to turn</span>
            <input type="range" min="0" max="12" value={turn} onChange={(e) => setTurn(+e.target.value)} aria-valuetext={`${Math.round(turn * 7.5)} degrees, ${turn === 12 ? 'unlocked' : turn === 0 ? 'locked' : 'turning'}`} />
          </label>
        </figcaption>
      </figure>
      <figure>
        <div className="manual-media"><img src="./render/key-sides.webp" width="1200" height="900" loading="lazy" alt="The door seen edge-on. BetterKey is on the inside, facing the hallway. A key wearing the BetterKey fob goes into the original keyhole on the street side." /><span className="side side-in">Inside</span><span className="side side-out">Outside</span></div>
        <figcaption>
          <h3>Outside, use your key.</h3>
          <p>Same key, same keyhole. BetterKey stays still on the other side of the door.</p>
        </figcaption>
      </figure>
      <small>V6 design, rendered from our CAD</small>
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

const status = [
  ['Done', 'A motor turning a real deadbolt', 'V1, on the test rig'],
  ['Done', 'Printed enclosures', 'V1 through V4'],
  ['Designed', 'V6 enclosure and the button for your key', 'In CAD'],
  ['Designed', 'Circuit boards for the lock and the key', 'Laid out, not made yet'],
  ['Next', 'Firmware, radio range, battery life and security', 'To be built and tested'],
  ['Not set', 'Which deadbolts fit, price and ship date', 'The waitlist hears first'],
]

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
        {versions.map((v) => (
          <li key={v.name}>
            <div className="version-name"><h3>{v.name}</h3><span>{v.kind}</span></div>
            <button type="button" className={v.className} onClick={() => setZoomed(v)} aria-label={`Enlarge: ${v.alt}`}>
              <img src={v.src} srcSet={`${v.src} 800w, ${v.full} ${v.width}w`} sizes="(max-width: 860px) 100vw, 55vw" width={v.width} height={v.height} alt="" loading="lazy" decoding="async" />
            </button>
            <div className="version-copy"><h4>{v.title}</h4><p>{v.copy}</p></div>
          </li>
        ))}
        <li className="version-now">
          <div className="version-name"><h3>V6</h3><span>CAD and board layout</span></div>
          <div className="boards">
            <img className="board-lock" src="./render/board-lock.webp" width="900" height="900" alt="The U-shaped circuit board for the lock unit, rendered from its layout file" loading="lazy" />
            <img className="board-key" src="./render/board-key.webp" width="400" height="690" alt="The small circuit board for the key, rendered from its layout file" loading="lazy" />
          </div>
          <div className="version-copy"><h4>Give it its own electronics.</h4><p>One board wraps around the motor. The other is small enough to sit on your key. Shown at the same scale.</p></div>
        </li>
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
  return <><Nav /><main><Hero /><Proof /><Demo /><Manual /><Exploded /><Without /><Build /><Waitlist /></main><Footer /></>
}
