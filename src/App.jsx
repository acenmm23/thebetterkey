import { ArrowDown, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import betterKeyKey from './assets/betterkey-key.webp'
import deadboltImg from './assets/deadbolt.webp'

const WAITLIST_URL = 'https://forms.gle/jDQy3swL2g5gwGGq8'
const HERO_WORDS = ['Your', 'front', 'door', 'should', 'work', 'like', 'your', 'car.']

const clamp01 = (value) => Math.min(1, Math.max(0, value))

function NoCloudGraphic() {
  return (
    <svg className="pillar-cloud-svg" viewBox="0 0 320 240" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="126" y="35" width="70" height="126" rx="14" />
        <line x1="147" y1="48" x2="175" y2="48" />
        <rect x="50" y="103" width="65" height="92" rx="13" />
        <rect x="64" y="124" width="37" height="43" rx="6" />
        <path d="M52 78c19-20 50-20 69 0M62 89c14-14 35-14 49 0M75 99c7-7 16-7 23 0" />
        <circle cx="86" cy="109" r="4" fill="currentColor" stroke="none" />
        <path d="M145 205c-4-16 4-29 18-37 18-10 39 3 39 23 0 6-2 11-5 16h-45c-3-1-5-1-7-2Z" />
        <line x1="155" y1="218" x2="192" y2="218" />
        <path d="M224 173c4-17 18-29 35-29 18 0 33 14 36 32 12 0 22 9 22 21 0 12-10 21-23 21h-67c-13 0-23-10-23-22 0-11 8-20 20-23Z" />
        <rect x="228" y="94" width="49" height="79" rx="18" />
        <circle cx="252" cy="117" r="7" />
        <circle cx="242" cy="144" r="3" fill="currentColor" stroke="none" />
        <circle cx="253" cy="144" r="3" fill="currentColor" stroke="none" />
        <circle cx="264" cy="144" r="3" fill="currentColor" stroke="none" />
        <circle cx="247" cy="155" r="3" fill="currentColor" stroke="none" />
        <circle cx="259" cy="155" r="3" fill="currentColor" stroke="none" />
        <line className="no-cloud-x" x1="35" y1="25" x2="290" y2="225" />
        <line className="no-cloud-x" x1="290" y1="25" x2="35" y2="225" />
      </g>
    </svg>
  )
}

function Nav() {
  return (
    <header className="nav-wrap">
      <nav className="nav shell">
        <a href="#top" className="brand" aria-label="theBetterKey home">thebetterkey</a>
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#build">Building</a>
          <a className="nav-cta" href="#waitlist">Join waitlist <ArrowRight size={14} strokeWidth={1.8}/></a>
        </div>
      </nav>
    </header>
  )
}

function LockDemo() {
  const [locked, setLocked] = useState(true)
  const status = locked ? 'Locked' : 'Unlocked'

  return (
    <div className={`compact-demo ${locked ? 'is-locked' : 'is-unlocked'}`}>
      <div className="compact-demo-copy">
        <span className="eyebrow">TRY IT</span>
        <h3>Press the key.<br/>Deadbolt turns.</h3>
        <p>No app in the middle. No fake door diagram either.</p>
      </div>

      <div className="compact-key-zone">
        <span className="compact-object-label">YOUR KEY</span>
        <button className="demo-key-hit" onClick={() => setLocked(v => !v)} aria-label={locked ? 'Unlock with BetterKey' : 'Lock with BetterKey'}>
          <img src={betterKeyKey} alt="BetterKey key with built-in button" />
        </button>
        <span className="click-nudge">CLICK THE BUTTON ↑</span>
      </div>

      <div className="compact-motion" aria-hidden="true">
        <span />
        <i />
        <span />
      </div>

      <div className="compact-lock-zone">
        <span className="compact-object-label">YOUR DEADBOLT</span>
        <div className="compact-device-shell">
          <span className="compact-device-logo">thebetterkey</span>
          <div className="compact-device-state"><i /> {status}</div>
        </div>
        <div className="bolt-status" aria-hidden="true">
          <span className="bolt-track"><i /></span>
          <span className="bolt-copy">{locked ? 'bolt extended' : 'bolt retracted'}</span>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  const heroRef = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (!desktop.matches || reducedMotion.matches) return undefined

    let rafId = 0

    const update = () => {
      const hero = heroRef.current
      if (!hero) return

      const heroTop = hero.getBoundingClientRect().top + window.scrollY
      const start = heroTop + 170
      const travel = Math.max(760, Math.min(1040, window.innerHeight * 1.05))
      setProgress(clamp01((window.scrollY - start) / travel))
    }

    const scheduleUpdate = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        update()
      })
    }

    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const shrink = clamp01((progress - 0.10) / 0.46)
  const posterScale = 1 - (0.16 * shrink)
  const posterFade = clamp01((progress - 0.48) / 0.16)
  const posterOpacity = 1 - posterFade

  const compactIn = clamp01((progress - 0.46) / 0.18)
  const compactOut = 1 - clamp01((progress - 0.92) / 0.08)
  const compactOpacity = compactIn * compactOut
  const compactY = 14 * (1 - compactIn)

  return (
    <section className="hero shell" id="top" ref={heroRef}>
      <div className="hero-kicker reveal">A better way through the front door.</div>

      <div
        className="hero-title-scroll"
        style={{ transform: `scale(${posterScale})`, opacity: posterOpacity }}
      >
        <h1 className="display hero-title reveal reveal-delay-1">
          Your front door<br/>should work<br/><em>like your car.</em>
        </h1>
      </div>

      <p
        className="hero-compact-line"
        aria-hidden="true"
        style={{ opacity: compactOpacity, transform: `translateY(${compactY}px)` }}
      >
        {HERO_WORDS.map((word, index) => {
          const wordIn = clamp01((progress - (0.47 + index * 0.035)) / 0.10)
          return (
            <span
              key={word}
              className={index >= 5 ? 'hero-compact-outline' : undefined}
              style={{ opacity: wordIn, transform: `translateY(${(1 - wordIn) * 12}px)` }}
            >
              {word}
            </span>
          )
        })}
      </p>

      <div className="hero-clarity reveal reveal-delay-2">
        <div className="hero-clarity-copy">
          <span className="eyebrow">THE PRODUCT</span>
          <h2>A button on your key.<br/>A motor on your deadbolt.</h2>
          <p>Press while you are walking up. BetterKey turns the deadbolt you already have. No phone. No Wi-Fi. No subscription. Your physical key still works normally.</p>
        </div>
        <a href="#why" className="text-link">Why it matters <ArrowDown size={16}/></a>
      </div>
      <LockDemo />
    </section>
  )
}

function WhyBetterKey() {
  return (
    <section className="why-better shell" id="why">
      <div className="why-intro">
        <span className="eyebrow">WHY BETTERKEY</span>
        <div className="why-intro-main">
          <h2 className="why-title">Your key isn’t broken.<br/><em>We made the keyway optional.</em></h2>
          <p>BetterKey keeps the physical key you already trust and adds another way in: press the button while you are approaching, then open the door when you get there.</p>
        </div>
      </div>
      <div className="approach-panel">
        <span className="eyebrow light">THE DIFFERENCE</span>
        <div className="approach-message"><span>Unlock on the way.</span><strong>Not at the door.</strong></div>
        <div className="approach-flow"><span>Approaching</span><i>→</i><span className="approach-accent">Press</span><i>→</i><span>Open</span></div>
        <p>Your physical key still works exactly like a physical key.</p>
      </div>
      <div className="value-split">
        <article className="value-case"><span className="eyebrow">FOR MOST PEOPLE</span><h3>A little easier.<br/><em>Every single day.</em></h3><p>Not life-changing. Just nicer. Press while you are walking up, and when you reach the door, it is already unlocked.</p></article>
        <article className="value-case"><span className="eyebrow">FOR SOME PEOPLE</span><h3>That same small change<br/><em>can mean a lot more.</em></h3><p>For anyone who finds gripping or twisting a key difficult, pressing a button can make everyday entry meaningfully easier.</p></article>
      </div>
      <div className="situational-note"><span className="eyebrow">AND SOMETIMES</span><p><strong>A button is simply easier.</strong> In the dark, in the cold, with gloves on, or in moments where a keyway asks for more precision than a press.</p></div>
      <div className="why-statement"><div><span>Keep the key.</span> <strong>Add the option.</strong></div><p>Use whichever makes sense in the moment. Nothing about normal key entry goes away.</p></div>
    </section>
  )
}

function AntiSmartLock() {
  return (
    <section className="anti-smart">
      <div className="shell anti-smart-inner">
        <div className="anti-smart-kicker">
          <span className="eyebrow light">THE OTHER REASON</span>
          <p>We wanted one useful smart-lock behavior. Not another smart-home appliance.</p>
        </div>

        <h2>Your front door<br/><em>doesn’t need a login.</em></h2>

        <div className="anti-smart-claims" aria-label="BetterKey requires no app, account, Wi-Fi, cloud, or subscription">
          <span>NO APP</span>
          <span>NO ACCOUNT</span>
          <span>NO WI-FI</span>
          <span>NO CLOUD</span>
          <span className="anti-subscription">NO SUBSCRIPTION</span>
        </div>

        <div className="anti-smart-bottom">
          <p>Some smart-lock ecosystems put advanced access or management features behind paid plans. BetterKey is designed around dedicated local entry instead.</p>
          <div className="monthly-bill-punch">
            <span className="eyebrow light">OUR RULE</span>
            <strong>Unlocking your own front door should not become a monthly bill.</strong>
          </div>
        </div>
      </div>
    </section>
  )
}

const pillars = [
  { image: betterKeyKey, imageClass: 'pillar-key', index: '01', title: 'Dedicated button', copy: 'The button lives right on the key you already carry. Press while you are approaching the door.' },
  { image: deadboltImg, imageClass: 'pillar-deadbolt', index: '02', title: 'Keeps your deadbolt', copy: 'Designed around the lock you already use, rather than replacing your whole front-door routine.' },
  { graphic: 'no-cloud', index: '03', title: 'Not another cloud lock', copy: 'Core access should not depend on your phone, Wi-Fi, voice assistant, or a cloud connection.' },
]

function HowItWorks() {
  return (
    <section className="section shell" id="how">
      <div className="section-head"><span className="eyebrow">THE IDEA</span><h2 className="section-title">Smart-home ease.<br/>Without the smart-home ritual.</h2></div>
      <div className="pillars">
        {pillars.map(({image, imageClass, graphic, index, title, copy}) => <article className="pillar" key={index}><div className="pillar-top"><span>{index}</span></div><div className="pillar-visual">{graphic === 'no-cloud' ? <NoCloudGraphic /> : <img src={image} alt="" className={imageClass} aria-hidden="true" />}</div><div><h3>{title}</h3><p>{copy}</p></div></article>)}
      </div>
    </section>
  )
}

function Manifesto() {
  return <section className="manifesto"><div className="shell manifesto-inner"><span className="eyebrow light">WHY</span><p className="manifesto-copy">Opening your home should be <span>boring.</span><br/>Fast. Physical. Reliable.<br/><i>One press and you’re in.</i></p></div></section>
}

const BUILD_LOG_URL = 'https://ahsonengineers.com/projects/betterkey/'

const buildSteps = [
  {
    key: 'v1',
    video: { src: './build/betterkey-v1-door.mp4', poster: './build/betterkey-v1-door-poster.jpg' },
    alt: 'The green V1 BetterKey prototype mounted on a wooden test rig, with the electronics spread across the bench below it',
    label: '01 · V1',
    title: 'Prove it moves.',
    copy: 'The first prototype on a wooden test rig, electronics still on the bench. Big on purpose. It only had to show that one press could turn a real deadbolt.',
  },
  {
    key: 'v1-v4',
    src: './build/betterkey-v1-v4-800.jpg',
    full: './build/betterkey-v1-v4-1500.jpg',
    srcSet: './build/betterkey-v1-v4-800.jpg 800w, ./build/betterkey-v1-v4-1500.jpg 1500w',
    alt: 'A small white V4 BetterKey enclosure next to the much larger green V1 enclosure on a notebook',
    label: '02 · V1 → V4',
    title: 'Shrink it down.',
    copy: 'V4 (white) next to V1 (green). Every version since V1 fits the same motor, batteries and electronics into less space.',
  },
  {
    key: 'prints',
    src: './build/betterkey-prints-800.jpg',
    full: './build/betterkey-prints-1320.jpg',
    srcSet: './build/betterkey-prints-800.jpg 800w, ./build/betterkey-prints-1320.jpg 1320w',
    alt: 'Several 3D-printed BetterKey enclosures in navy, orange, green and white on a desk with a gearmotor, battery pack and digital calipers',
    label: '03 · Every print',
    title: 'Find what fails.',
    copy: 'Each print shows what CAD can’t: how parts fit, go together and pack around the lock. Build it, break it, fix it, print the next one.',
  },
  {
    key: 'cad',
    src: './build/betterkey-cad-800.jpg',
    full: './build/betterkey-cad-1440.jpg',
    srcSet: './build/betterkey-cad-800.jpg 800w, ./build/betterkey-cad-1440.jpg 1440w',
    alt: 'CAD model of the V4A3 BetterKey enclosure with two cylindrical batteries under a sliding lid',
    label: '04 · Now · V4A3',
    title: 'One tidy enclosure.',
    copy: 'Two CR123A cells under a sliding lid, a removable motor housing and a cover for the electronics. In CAD now, and being printed and tested next.',
  },
]

function BuildStory() {
  const dialogRef = useRef(null)
  const [zoomed, setZoomed] = useState(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (zoomed && !dialog.open) dialog.showModal()
    if (!zoomed && dialog.open) dialog.close()
  }, [zoomed])

  return (
    <section className="section shell proof" id="build">
      <div className="proof-head">
        <div>
          <span className="eyebrow">BUILDING IN PUBLIC</span>
          <h2 className="section-title">Not a render.<br/>A product in progress.</h2>
        </div>
        <div className="proof-intro">
          <p>theBetterKey is being designed, printed, wired, broken, rebuilt and tested in public. These are real prototypes off the bench, not launch photos.</p>
          <div className="proof-links">
            <a href="https://instagram.com/ahsonmade" target="_blank" rel="noreferrer" className="outline-link">Follow the build <ArrowRight size={15}/></a>
            <a href={BUILD_LOG_URL} target="_blank" rel="noreferrer" className="text-link">Full build log <ArrowUpRight size={15}/></a>
          </div>
        </div>
      </div>

      <ol className="proof-grid">
        {buildSteps.map((step) => (
          <li className={`proof-tile proof-tile--${step.key}`} key={step.key}>
            <div className="proof-media">
              {step.video ? (
                <video controls playsInline preload="none" poster={step.video.poster} aria-label={step.alt}>
                  <source src={step.video.src} type="video/mp4" />
                </video>
              ) : (
                <button type="button" className="proof-zoom" onClick={() => setZoomed(step)} aria-label={`Enlarge photo: ${step.title}`}>
                  <img src={step.src} srcSet={step.srcSet} sizes={step.key === 'v1-v4' ? '(max-width: 900px) 100vw, 64vw' : '(max-width: 900px) 100vw, (max-width: 1100px) 64vw, 31vw'} alt={step.alt} loading="lazy" decoding="async" />
                </button>
              )}
            </div>
            <div className="proof-caption">
              <span className="mono-label">{step.label}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </div>
          </li>
        ))}
      </ol>

      <dialog
        className="proof-lightbox"
        ref={dialogRef}
        onClose={() => setZoomed(null)}
        onClick={(e) => { if (e.target === e.currentTarget) setZoomed(null) }}
      >
        {zoomed && (
          <figure>
            <img src={zoomed.full} alt={zoomed.alt} />
            <figcaption><span className="mono-label">{zoomed.label}</span> {zoomed.title}</figcaption>
          </figure>
        )}
        <button type="button" className="proof-lightbox-close" onClick={() => setZoomed(null)} aria-label="Close photo"><X size={20}/></button>
      </dialog>
    </section>
  )
}

function Waitlist() {
  const [email, setEmail] = useState('')
  const formUrl = useMemo(() => WAITLIST_URL, [])
  function handleSubmit(e) { e.preventDefault(); if (email.trim()) navigator.clipboard?.writeText(email.trim()).catch(() => {}); window.open(formUrl, '_blank', 'noopener,noreferrer') }
  return (
    <section className="waitlist" id="waitlist"><div className="shell waitlist-inner"><div><span className="eyebrow light">EARLY ACCESS</span><h2>Be first<br/>through the door.</h2></div><div className="waitlist-right"><p>Join the list for prototype updates, early testing, and first access when theBetterKey is ready.</p><form onSubmit={handleSubmit}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com"/><button type="submit">Join waitlist <ArrowRight size={17}/></button></form><small>For now this opens the current waitlist form. We’ll connect true one-step signup next.</small></div></div></section>
  )
}

function Footer() {
  return <footer className="footer"><div className="shell footer-inner"><a href="#top" className="brand footer-brand">thebetterkey</a><div className="footer-meta"><span>Built in Santa Cruz, CA</span><a href="https://instagram.com/ahsonmade" target="_blank" rel="noreferrer">Instagram</a><span>© {new Date().getFullYear()}</span></div></div></footer>
}

export default function App() {
  return <><Nav/><main><Hero/><WhyBetterKey/><AntiSmartLock/><HowItWorks/><Manifesto/><BuildStory/><Waitlist/></main><Footer/></>
}
