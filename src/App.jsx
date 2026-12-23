import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import deadboltPhoto from './assets/deadbolt-extended.png'
import keyPhoto from './assets/key-photo.webp'
import boltPhoto from './assets/lock-bolt.webp'
import pocketPhoto from './assets/lock-pocket.webp'
import { BatteryArt } from './Drawings.jsx'
import { shot } from './shots.js'

const WAITLIST_URL = 'https://forms.gle/jDQy3swL2g5gwGGq8'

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
    label: '04 · V4A3',
    title: 'One tidy enclosure.',
    copy: 'Two CR123A cells under a sliding lid, a removable motor housing and a cover for the electronics. V6 is in CAD now.',
  },
]


function Shot({ media, alt, eager, tall }) {
  if (media.video) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return <video className="shot" src={media.video} poster={media.image} autoPlay={!still} muted loop playsInline aria-label={alt} />
  }
  return <picture>{tall && <source media="(max-width: 640px)" srcSet={tall} />}<img className="shot" src={media.image} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'} /></picture>
}

function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="brand" aria-label="theBetterKey home">thebetterkey</a>
      <nav aria-label="Main">
        <a className="nav-link" href="#how">How it works</a>
        <a className="nav-link" href="#build">The build</a>
        <a className="pill" href="#waitlist">Join waitlist</a>
      </nav>
    </header>
  )
}

// The bolt is cut from the hero photo and slides over a matching photo of the empty pocket.
function LockScene() {
  const [locked, setLocked] = useState(true)
  return (
    <section className="try-it" id="try">
      <div className={`lock-scene ${locked ? '' : 'is-open'}`}>
        <div className="lock-photo" aria-hidden="true">
          <img src={shot('hero').image} alt="" />
          <img className="lock-pocket" src={pocketPhoto} alt="" />
          <span className="lock-window"><img className="lock-bolt" src={boltPhoto} alt="" /></span>
        </div>
        <div className="lock-copy"><h2>Go on, <em>press it.</em></h2><p>One press turns the deadbolt. Press again to lock.</p></div>
        <span className="lock-state" role="status">{locked ? 'Locked' : 'Unlocked'}</span>
        <button type="button" className="lock-key" onClick={() => setLocked((v) => !v)} aria-label={locked ? 'Press the key to unlock' : 'Press the key to lock'}>
          <img src={keyPhoto} alt="" /><span className="lock-press" />
        </button>
        <small>Concept image</small>
      </div>
    </section>
  )
}

function HeroCopy() {
  return (
    <div className="hero-copy">
      <h1>Your front door should work like your car.</h1>
      <p>A button on your key. A small motor on the deadbolt you already have. Press it on the way to the door.</p>
      <div className="actions">
        <a className="pill pill-light" href="#waitlist">Join the waitlist</a>
        <a className="pill pill-ghost" href="#how">How it works</a>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero hero-photo" id="top">
      <Shot media={shot('hero')} tall={shot('hero-tall').image} eager alt="Concept image of the white BetterKey unit mounted over a deadbolt on the inside of a charcoal front door, with the trim cut back to show the deadbolt sitting in the wooden frame" />
      <HeroCopy />
      <small className="concept">Concept image</small>
    </section>
  )
}

const manual = [
  { slot: 'manual-key', title: 'Outside, use the key', copy: 'It still goes in and turns like it always has. The box stays still.', alt: 'Concept image of a door seen edge-on: a leather-covered key entering the deadbolt from the porch side, with the white BetterKey unit on the indoor side' },
  { slot: 'manual-turn', title: 'Inside, turn the box', copy: 'Spin the whole thing a quarter turn by hand.', alt: 'Concept image of a hand turning the white BetterKey unit on its square base, inside a charcoal front door' },
]

function Manual() {
  return (
    <section className="manual" id="manual">
      <div><h2>Or do it <em>by hand.</em></h2><p>The button is a shortcut. Manual control never goes away.</p></div>
      {manual.map(({ slot, title, copy, alt }) => (
        <figure key={slot}>
          <div className="manual-media"><Shot media={shot(slot)} alt={alt} /></div>
          <figcaption><h3>{title}</h3><p>{copy}</p></figcaption>
        </figure>
      ))}
      <small>Concept images</small>
    </section>
  )
}

const tiles = [
  { slot: 'deadbolt', title: 'Keep your deadbolt', copy: 'The unit mounts on the inside and turns the lock you already have.', alt: 'A brushed nickel deadbolt on a painted door', art: <img className="crop-lock" src={deadboltPhoto} alt="" /> },
  { slot: 'key', title: 'Keep your key', copy: 'The button lives on the key you carry. The key itself still works like a key.', alt: 'A house key in a tan leather cover with a round button', art: <img className="tile-key-photo" src={keyPhoto} alt="" /> },
  { slot: 'batteries', title: 'Keep it simple', copy: 'Two CR123A batteries under a sliding lid. That is the power system.', alt: 'The BetterKey unit with its lid slid open, showing two batteries', art: <BatteryArt /> },
]

function HowItWorks() {
  return (
    <section className="band" id="how">
      <h2>Unlock on the way. <em>Not at the door.</em></h2>
      <p className="lede">Press while you are walking up. By the time you reach the handle, it is already open.</p>
      <div className="tiles">
        {tiles.map(({ slot, title, copy, alt, art }) => {
          const media = shot(slot)
          return (
            <article key={slot}>
              <div className={`tile-media tile-${slot}`}>{media ? <Shot media={media} alt={alt} /> : art}</div>
              <h3>{title}</h3><p>{copy}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

const moments = [
  { slot: 'hands-full', title: 'Hands full', copy: 'An armful of groceries, one thumb free.' },
  { slot: 'after-dark', title: 'After dark', copy: 'No hunting for the keyhole by phone light.' },
  { slot: 'gloves-on', title: 'Gloves on', copy: 'A press works when fingertips don’t.' },
  { slot: 'stiff-hands', title: 'Stiff hands', copy: 'For anyone who finds gripping and twisting a key hard, this is the big one.' },
  { slot: 'pouring-rain', title: 'Pouring rain', copy: 'Walk straight in instead of standing in it.' },
]

function Moments() {
  const rail = useRef(null)
  const move = (dir) => rail.current.scrollBy({ left: dir * (rail.current.firstChild.offsetWidth + 16) })
  return (
    <section className="moments">
      <div className="moments-head">
        <h2>A little easier, <em>every single day.</em></h2>
        <div className="arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Previous moments"><ArrowLeft size={20} /></button>
          <button type="button" onClick={() => move(1)} aria-label="More moments"><ArrowRight size={20} /></button>
        </div>
      </div>
      <ul ref={rail} className="rail" tabIndex={0} aria-label="Everyday moments">
        {moments.map(({ slot, title, copy }) => {
          const media = shot(slot)
          return <li key={slot} className={`moment ${slot} ${media ? 'has-shot' : ''}`}>{media && <Shot media={media} alt="" />}<div><h3>{title}</h3><p>{copy}</p></div></li>
        })}
      </ul>
      <small className="moments-note">Concept images</small>
    </section>
  )
}

function Without() {
  return (
    <section className="without">
      <h2>Your front door doesn’t need a login.</h2>
      <ul>{['App', 'Account', 'Wi-Fi', 'Cloud', 'Subscription'].map((x) => <li key={x}><s>{x}</s></li>)}</ul>
      <p>Unlocking your own front door should not become a monthly bill.</p>
    </section>
  )
}

const facts = [
  ['Works with', 'The deadbolt already on your door'],
  ['Power', 'Two CR123A batteries'],
  ['Your physical key', 'Still works'],
  ['Current version', 'V6, in CAD now'],
  ['Price and ship date', 'Not set yet. The waitlist hears first.'],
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
    <section className="band" id="build">
      <h2>Real prototypes. <em>Real bench.</em></h2>
      <p className="lede">theBetterKey is being designed, printed, broken and rebuilt in public. Everything in this section is a photo, video or CAD screen from the actual build.</p>
      <div className="actions">
        <a className="pill" href="https://instagram.com/ahsonmade" target="_blank" rel="noreferrer">Follow the build</a>
        <a className="more" href={BUILD_LOG_URL} target="_blank" rel="noreferrer">Full build log <ArrowUpRight size={17} /></a>
      </div>
      <ol className="steps">
        {buildSteps.map((step) => (
          <li key={step.key} className={`step-${step.key}`}>
            {step.video
              ? <video controls playsInline preload="none" poster={step.video.poster} aria-label={step.alt}><source src={step.video.src} type="video/mp4" /></video>
              : <button type="button" onClick={() => setZoomed(step)} aria-label={`Enlarge photo: ${step.title}`}><img src={step.src} srcSet={step.srcSet} sizes="(max-width: 800px) 100vw, 60vw" alt={step.alt} loading="lazy" decoding="async" /></button>}
            <h3>{step.title}</h3><p>{step.copy}</p>
          </li>
        ))}
      </ol>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <dialog
        className="lightbox"
        ref={dialogRef}
        onClose={() => setZoomed(null)}
        onClick={(e) => { if (e.target === e.currentTarget) setZoomed(null) }}
      >
        {zoomed && (
          <figure>
            <img src={zoomed.full} alt={zoomed.alt} />
            <figcaption><span>{zoomed.label}</span> {zoomed.title}</figcaption>
          </figure>
        )}
        <button type="button" className="lightbox-close" onClick={() => setZoomed(null)} aria-label="Close photo"><X size={20}/></button>
      </dialog>
    </section>
  )
}

function Waitlist() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  async function handleSubmit(e) {
    e.preventDefault()
    // Open the form first, inside the click, so pop-up blockers allow it.
    window.open(WAITLIST_URL, '_blank', 'noopener,noreferrer')
    let copied = false
    try { await navigator.clipboard.writeText(email.trim()); copied = true } catch { copied = false }
    setStatus(copied
      ? 'The sign-up form opened in a new tab. Your email is copied, so just paste it in.'
      : 'The sign-up form opened in a new tab. Enter your email there to finish.')
  }
  return (
    <section className="waitlist" id="waitlist">
      <h2>Be first through the door.</h2>
      <p>Prototype updates, early testing, and first access when theBetterKey is ready.</p>
      <form onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
        <button type="submit" className="pill pill-light">Join the waitlist</button>
      </form>
      <p className="note" aria-live="polite">{status || 'Opens a short sign-up form in a new tab.'}</p>
    </section>
  )
}

function Footer() {
  return <footer><a href="#top" className="brand">thebetterkey</a><span>Built in Santa Cruz, CA</span><a href="https://instagram.com/ahsonmade" target="_blank" rel="noreferrer">Instagram</a><span>© {new Date().getFullYear()}</span></footer>
}

export default function App() {
  return <><Nav /><main><Hero /><LockScene /><Manual /><HowItWorks /><Moments /><Without /><Build /><Waitlist /></main><Footer /></>
}
