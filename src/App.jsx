import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Journey from './Journey.jsx'
import Waitlist from './Waitlist.jsx'

const BUILD_LOG_URL = 'https://ahsonengineers.com/projects/betterkey/'
const INSTAGRAM_URL = 'https://instagram.com/ahsonmade'

function Nav() {
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  const toggle = useRef(null)
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section, footer')]
    const meta = document.querySelector('meta[name="theme-color"]')
    let raf = 0
    const paint = () => {
      raf = 0
      const bar = header.current
      const line = bar.offsetHeight + 12 // the section touching the bar, also right after a menu jump
      const under = sections.find((s) => s.getBoundingClientRect().bottom > line) || sections.at(-1)
      let color = getComputedStyle(under).backgroundColor
      if (color === 'rgba(0, 0, 0, 0)') color = 'rgb(255, 255, 255)'
      const [r, g, b] = color.match(/[\d.]+/g).map(Number)
      // At the very top the photo runs up behind the bar. Once text can scroll under it, the bar turns solid.
      bar.style.setProperty('--bar', under.id === 'top' && window.scrollY < 24 ? 'transparent' : color)
      bar.classList.toggle('is-light', r * 0.3 + g * 0.59 + b * 0.11 > 150)
      meta.content = color
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
    paint()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])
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
          <a className="nav-link" href="#pieces">In the box</a>
          <a className="nav-link" href="#try">Try it</a>
          <a className="nav-link" href="#build">The build</a>
        </div>
        <a className="pill" href="#waitlist" onClick={() => setOpen(false)}>Get BetterKey</a>
        <button type="button" className="nav-toggle" ref={toggle} aria-expanded={open} aria-controls="nav-links" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={24} /> : <Menu size={24} />}</button>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media="(max-width: 900px)" srcSet="./render/hero-tall-720.webp?v=5 720w, ./render/hero-tall-1080.webp?v=5 1080w" sizes="100vw" />
        <img src="./render/hero-2400.webp?v=5" srcSet="./render/hero-1400.webp?v=5 1400w, ./render/hero-2400.webp?v=5 2400w" sizes="100vw" width="2400" height="1350" fetchPriority="high" alt="The white BetterKey unit mounted over the deadbolt on the inside of a charcoal front door. A house key wearing the white two-button BetterKey fob hangs from the handle. The street outside shows through the window beside the door." />
      </picture>
      <div className="hero-copy">
        <h1><span>Your key.</span> <span>Now with a button.</span></h1>
        <p>BetterKey mounts over the inside of the deadbolt you already have. Press the button on your key and it turns the lock for you. No app. No internet.</p>
        <div className="actions">
          <a className="pill pill-light" href="#waitlist">Get BetterKey</a>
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

const fob = {
  name: 'Fob V7', kind: 'CAD, not printed yet', src: './build/betterkey-fob-v7-800.jpg?v=1', full: './build/betterkey-fob-v7-1440.jpg?v=1', width: 1440, height: 900,
  alt: 'On the left, the earlier fob with four screws in its back. On the right, the new one open, with two hooks on its lid and two screws beside it',
  title: 'Take out two screws.', copy: 'V6, on the left, had four. On V7 two hooks replace the top pair: the lid drops on, slides 2 mm and locks, and the last two screws stop it sliding back. In CAD the slide first hit the key ring sleeve, two pegs and the battery wire, so each got room to move.',
}

const latest = {
  name: 'V11', kind: 'CAD', src: './build/betterkey-v11-set-800.jpg?v=3', full: './build/betterkey-v11-set-1640.jpg?v=3', width: 1640, height: 1093,
  alt: 'The V11 lock design, a white rounded box, next to two house keys, one with a white fob and one with a black fob',
  title: 'Make it turn properly.', copy: 'The whole box now turns smoothly by hand, and the fob got slimmer.',
}

const status = [
  ['Done', 'A motor turning a real deadbolt', 'V1, on the test rig'],
  ['Done', 'Printed enclosures', 'V1 through V4'],
  ['Designed', 'V11 enclosure and the fob for your key', 'In CAD'],
  ['Designed', 'Circuit boards for the lock and the key', 'Laid out, not made yet'],
  ['Next', 'The fob’s sliding lid', 'To be printed, then twisted until it breaks'],
  ['Next', 'Firmware, radio range, battery life and security', 'To be built and tested'],
  ['Not set', 'Which deadbolts fit, how many fobs you get, price and ship date', 'The waitlist hears first'],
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
        <Version v={latest} onZoom={setZoomed} />
        <Version v={fob} onZoom={setZoomed} />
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
  return <footer><a href="#top" className="brand">thebetterkey</a><span>Designed and built by <a href="https://ahsonengineers.com/" target="_blank" rel="noreferrer">Ahson Momin</a> in Santa Cruz, CA</span><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a><span>© {new Date().getFullYear()}</span></footer>
}

export default function App() {
  return <><Nav /><main><Hero /><Journey /><Proof /><Without /><Build /><Waitlist /></main><Footer /></>
}
