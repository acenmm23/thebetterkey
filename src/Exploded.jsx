import { useEffect, useRef, useState } from 'react'

const FRAMES = 24
// x, y: where each label points in the last frame, in percent of that picture. up: label goes above the part. line: leader length.
const lockParts = [
  { name: 'Door plate', wide: [8.5, 61.5], tall: [68, 91.5] },
  { name: 'Sliding latch', wide: [12.5, 33], up: true, line: 10, tall: [65, 87] },
  { name: 'Retainer ring', wide: [16.5, 60], line: 11, tall: [64.5, 82] },
  { name: 'Bearing', wide: [21.2, 31], up: true, tall: [62, 77] },
  { name: 'Hub', wide: [26.2, 58], tall: [60, 72.2] },
  { name: 'Notched disc', note: 'Clicks into place', wide: [31.4, 36], up: true, line: 7, tall: [58, 67] },
  { name: 'Adapter', note: 'Turns your deadbolt', wide: [36.2, 52.5], line: 22, tall: [50, 61] },
  { name: 'Housing', note: 'The box you turn by hand', wide: [45.5, 29], up: true, tall: [69, 52] },
  { name: 'Gear motor', wide: [57, 68], line: 9, tall: [51, 44.2] },
  { name: 'Circuit board', note: 'Listens for your key', wide: [62.5, 35.5], up: true, tall: [66, 38.6] },
  { name: 'Battery holders', wide: [68.6, 74], tall: [60, 32.5] },
  { name: 'CR123A cells', wide: [77.2, 48.5], up: true, line: 15, tall: [58.5, 25.6] },
  { name: 'Inner cover', wide: [83, 79], tall: [67.5, 19.4] },
  { name: 'Sliding lid', wide: [94, 21], up: true, tall: [78, 8] },
]
const keyParts = [
  { name: 'Front cover', at: [76, 12] },
  { name: 'Two buttons', at: [60, 21.5] },
  { name: 'Circuit board', at: [73, 31] },
  { name: 'Grip pad', at: [58, 39.5] },
  { name: 'Your key', at: [31, 46.5], left: true },
  { name: 'Key frame', at: [78.5, 54] },
  { name: 'Battery holder', at: [67.5, 64] },
  { name: 'CR2016 cell', at: [68.5, 70] },
  { name: 'Battery tray', at: [80, 78] },
  { name: 'Battery door', at: [79, 86] },
]
// Where the closed fob sits in the first key frame. fob-0.webp is this same crop, so the two can swap without a jump.
const FOB = { x: 0.3, y: 272 / 1350, w: 350 / 900 }
const clamp = (v) => Math.min(1, Math.max(0, v))
const part = (p, from, to) => clamp((p - from) / (to - from))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const src = (name, i) => `./render/${name}-${String(i).padStart(2, '0')}.webp?v=3`

function player(canvas, name, queue) {
  const images = []
  let last = -1
  return {
    load() {
      const order = [0, FRAMES - 1, ...Array.from({ length: FRAMES - 2 }, (_, i) => i + 1)]
      order.forEach((i) => {
        const im = new Image()
        images[i] = im
        im.onload = () => { im.ready = true; queue() }
        im.src = src(name, i)
      })
    },
    show(t) {
      const want = Math.round(t * (FRAMES - 1))
      // Until every frame has arrived, show the nearest one that has.
      let i = want
      for (let d = 0; d < FRAMES; d += 1) {
        if (images[want - d]?.ready) { i = want - d; break }
        if (images[want + d]?.ready) { i = want + d; break }
      }
      if (!images[i]?.ready || i === last) return
      last = i
      canvas.width = images[i].naturalWidth
      canvas.height = images[i].naturalHeight
      canvas.getContext('2d').drawImage(images[i], 0, 0)
    },
  }
}

// Scroll drives the whole story: line drawing, render, the lock comes apart and stays apart,
// the key fob opens to show the key inside, closes again, then drops into the demo below.
export default function Exploded() {
  const section = useRef(null)
  const pin = useRef(null)
  const stage = useRef(null)
  const lockCanvas = useRef(null)
  const lockDrawing = useRef(null)
  const keyBox = useRef(null)
  const keyCanvas = useRef(null)
  const keyDrawing = useRef(null)
  const [show, setShow] = useState({ lock: false, key: false, onKey: false })
  const [tall, setTall] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const lay = tall ? 'tall' : 'wide'

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const change = () => setTall(mq.matches)
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (still) return
    const fob = document.getElementById('fob')
    const demo = document.getElementById('try')
    let raf = 0
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const lock = player(lockCanvas.current, lay, queue)
    const key = player(keyCanvas.current, 'key', queue)

    // The fob in the demo is the one that falls. It starts exactly over the closed fob in the picture and lands in its own place.
    const drop = (closed, nav) => {
      const q = clamp((window.innerHeight - demo.getBoundingClientRect().top) / (window.innerHeight - nav))
      keyCanvas.current.style.opacity = closed ? 0 : 1
      fob.style.opacity = closed ? 1 : 0
      fob.style.pointerEvents = q > 0.9 ? '' : 'none'
      fob.toggleAttribute('data-falling', q < 1)
      fob.style.setProperty('--landed', q)
      if (!closed || q >= 1) { fob.style.transform = ''; return }
      const home = fob.offsetParent.getBoundingClientRect()
      const box = keyBox.current.getBoundingClientRect()
      const lifted = nav - pin.current.getBoundingClientRect().top // how far the pinned view has scrolled away
      const from = { x: box.left + box.width * FOB.x, y: box.top + lifted + box.height * FOB.y, w: box.width * FOB.w }
      const e = ease(q)
      const x = mix(from.x, home.left + fob.offsetLeft, e) - home.left - fob.offsetLeft
      const y = mix(from.y, home.top + fob.offsetTop, e) - home.top - fob.offsetTop
      fob.style.transform = `translate(${x}px, ${y}px) scale(${mix(from.w / fob.offsetWidth, 1, e)}) rotate(${Math.sin(q * Math.PI) * 7}deg)`
    }

    function draw() {
      raf = 0
      const nav = parseFloat(getComputedStyle(pin.current).top)
      const box = section.current.getBoundingClientRect()
      const p = clamp((nav - box.top) / (box.height - pin.current.offsetHeight))
      const wipe = `inset(0 0 0 ${part(p, 0.02, 0.12) * 100}%)`
      const apart = part(p, 0.14, 0.4)
      const turn = tall ? ease(part(p, 0.5, 0.58)) : 1
      lockDrawing.current.style.clipPath = wipe
      keyDrawing.current.style.clipPath = tall ? 'inset(0 0 0 100%)' : wipe
      stage.current.style.setProperty('--apart', apart)
      stage.current.style.setProperty('--turn', turn)
      lock.show(apart)
      key.show(Math.min(part(p, 0.54, 0.7), 1 - part(p, 0.83, 0.96)))
      const next = { lock: p > 0.38 && (!tall || p < 0.5), key: p > 0.69 && p < 0.84, onKey: p > 0.53 }
      setShow((s) => (s.lock === next.lock && s.key === next.key && s.onKey === next.onKey ? s : next))
      drop(p > 0.965, nav)
    }

    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); lock.load(); key.load() } }, { rootMargin: '120% 0px' })
    near.observe(section.current)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    queue()
    return () => {
      near.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [lay, still, tall])

  const label = (p, [x, y]) => (
    <li key={p.name} className={p.up ? 'up' : p.left ? 'left' : ''} style={{ left: `${x}%`, top: `${y}%`, '--line': `${p.line || 3}cqh` }}><b>{p.name}</b>{p.note && <span>{p.note}</span>}</li>
  )
  return (
    <section className={`inside ${still ? 'is-still' : ''}`} id="inside" ref={section}>
      <div className="inside-pin" ref={pin}>
        <div className={`inside-heads ${show.onKey ? 'on-key' : ''}`}>
          <div className="inside-head">
            <h2>What’s in the box.</h2>
            <p>The motor turns your deadbolt. A real bearing lets the whole box turn smoothly by hand, and one latch holds it on the door.</p>
          </div>
          <div className="inside-head">
            <h2>What’s on your key.</h2>
            <p>The fob closes around the key you already use. The long button unlocks, the short one locks.</p>
          </div>
        </div>
        <div className="inside-stage" ref={stage}>
          <div className={`lock-view ${show.lock || still ? 'show-labels' : ''}`}>
            {still
              ? <img className="inside-frame" src={src(lay, FRAMES - 1)} alt="" loading="lazy" />
              : <><canvas className="inside-frame" ref={lockCanvas} aria-hidden="true" /><img className="inside-frame" ref={lockDrawing} src={`./render/${lay}-drawing.webp?v=3`} alt="" loading="lazy" /></>}
            <ul aria-label="Parts of the lock, from the door outwards">{lockParts.map((p) => label(p, p[lay]))}</ul>
          </div>
          <div className={`key-view ${show.key || still ? 'show-labels' : ''}`} ref={keyBox}>
            {still
              ? <img className="inside-frame" src={src('key', FRAMES - 1)} alt="" loading="lazy" />
              : <><canvas className="inside-frame" ref={keyCanvas} aria-hidden="true" /><img className="inside-frame" ref={keyDrawing} src="./render/key-drawing.webp?v=3" alt="" loading="lazy" /></>}
            <ul aria-label="Parts of the key fob, front to back">{keyParts.map((p) => label(p, p.at))}</ul>
          </div>
        </div>
        <small>V11 lock and V5 key fob, drawn and rendered from our CAD. The boards are laid out but not made yet.</small>
      </div>
    </section>
  )
}
