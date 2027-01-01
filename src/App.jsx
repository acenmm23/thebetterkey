import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Journey from './Journey.jsx'
import Waitlist from './Waitlist.jsx'
import Why from './Why.jsx'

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
          <a className="nav-link" href="#why">Why</a>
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

// Phones held sideways get the wide layout and photo. Keep in step with the preload in index.html and the media rules in site.css.
const TALL = '(max-width: 559px), (max-width: 900px) and (min-height: 501px)'

function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media={TALL} srcSet="./render/hero-tall-720.webp?v=6 720w, ./render/hero-tall-1080.webp?v=6 1080w" sizes="100vw" />
        <img src="./render/hero-2400.webp?v=6" srcSet="./render/hero-1400.webp?v=6 1400w, ./render/hero-2400.webp?v=6 2400w" sizes="100vw" width="2400" height="1350" fetchPriority="high" alt="The white BetterKey unit mounted over the deadbolt on the inside of a dark brown wooden front door. A house key wearing the white two-button BetterKey fob hangs from the handle. The street outside shows through the window beside the door." />
      </picture>
      <div className="hero-copy">
        <h1><span>Your key.</span> <span>Now with a button.</span></h1>
        <p>BetterKey mounts over the inside of the deadbolt you already have. Press the button on your key and it turns the lock for you. No app. No internet.</p>
        <div className="actions">
          <a className="pill pill-light" href="#waitlist">Get BetterKey</a>
          <a className="pill pill-ghost" href="#try">Try the button</a>
        </div>
      </div>
      <small>Coming next</small>
    </section>
  )
}

// A video's still picture loads right away unless it is held back until the video is near.
function FirstVideo() {
  const video = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect() } }, { rootMargin: '150% 0px' })
    seen.observe(video.current)
    return () => seen.disconnect()
  }, [])
  return (
    <video ref={video} controls playsInline preload="none" poster={near ? './build/betterkey-v1-door-poster.webp' : undefined} width="720" height="1280" aria-label="The green V1 prototype on a wooden test rig, with its electronics on the bench below">
      <source src="./build/betterkey-v1-door.mp4" type="video/mp4" />
    </video>
  )
}

// The history in four beats: V1 worked, a lot happened, it got small, the next one is on its way.
function Build() {
  return (
    <>
      <section className="proof" id="build">
        <FirstVideo />
        <div>
          <p className="version">V1</p>
          <h2>The first one was big, green and it worked.</h2>
          <p className="lede">One button press, one real deadbolt. Everything since has been about making it smaller.</p>
        </div>
      </section>
      <section className="pile">
        <div className="pile-head">
          <p className="version">V2, V3, V4…</p>
          <h2>Then a lot happened in the middle.</h2>
          <p>Print it, measure it, print it again.</p>
        </div>
        <img src="./build/betterkey-prints-800.jpg" srcSet="./build/betterkey-prints-800.webp 800w, ./build/betterkey-prints-1100.webp 1100w, ./build/betterkey-prints-1320.jpg 1320w" sizes="(max-width: 1480px) 90vw, 1400px" width="1320" height="700" alt="A desk covered in printed BetterKey boxes in navy, green, orange, black and white, with a motor, a battery pack and calipers" loading="lazy" decoding="async" />
      </section>
      <section className="proof proof-small">
        <div>
          <h2>Then it got small.</h2>
          <p className="lede">That’s V1 next to it.</p>
        </div>
        <img src="./build/betterkey-v1-v4-800.jpg" srcSet="./build/betterkey-v1-v4-800.webp 800w, ./build/betterkey-v1-v4-1100.webp 1100w, ./build/betterkey-v1-v4-1500.jpg 1500w" sizes="(max-width: 900px) 90vw, 55vw" width="1500" height="1000" alt="The small white prototype next to the much larger green V1, on a notebook" loading="lazy" decoding="async" />
      </section>
      <section className="next">
        <img src="./render/v11-dark-1200.webp?v=1" srcSet="./render/v11-dark-1200.webp?v=1 1200w, ./render/v11-dark-2400.webp?v=1 2400w" sizes="100vw" width="2400" height="1350" alt="The V11 BetterKey, a rounded white box, sitting in the dark with light catching its edges" loading="lazy" decoding="async" />
        <div>
          <p className="version"><s>V11</s> Are we still keeping track?</p>
          <h2>The next one is about to get real.</h2>
          <p className="lede">New box. New fob. <br />Our own circuit boards, about to go into production.</p>
          <div className="actions">
            <a className="pill pill-light" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Follow the build</a>
            <a className="more" href={BUILD_LOG_URL} target="_blank" rel="noreferrer">Full build log <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </>
  )
}

function Footer() {
  // The page is written out at build time, so the year is corrected once it runs.
  const year = useSyncExternalStore(() => () => {}, () => new Date().getFullYear(), () => __BUILD_YEAR__)
  return <footer><a href="#top" className="brand">thebetterkey</a><span>Designed and built by <a href="https://ahsonengineers.com/" target="_blank" rel="noreferrer">Ahson Momin</a> in Santa Cruz, CA</span><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a><span>© {year}</span></footer>
}

export default function App() {
  return <><Nav /><main><Hero /><Why /><Journey /><Build /><Waitlist /></main><Footer /></>
}
