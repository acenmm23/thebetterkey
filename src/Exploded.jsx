import { useEffect, useRef, useState } from 'react'

const FRAMES = 24
// x, y: where the part sits in the last frame, in percent of the picture. up: label goes above the part.
const parts = [
  { name: 'Door mount', note: 'Stays on the door', wide: [14.7, 64.8], tall: [70.4, 90] },
  { name: 'Adapter', note: 'Turns your deadbolt', wide: [24.4, 40.1], up: true, line: 24, tall: [53.3, 78.6] },
  { name: 'Housing', note: 'The box you can turn by hand', wide: [35, 74.5], tall: [73.1, 66] },
  { name: 'Gear motor', note: 'Does the turning', wide: [48.3, 69.8], line: 12, tall: [53.4, 54.6] },
  { name: 'Circuit board', note: 'Listens for your key', wide: [53, 29.4], up: true, tall: [69.8, 47] },
  { name: 'Battery holders', wide: [60, 78.3], tall: [63.4, 39] },
  { name: 'Two CR123A cells', note: 'Off-the-shelf batteries', wide: [68.5, 46.9], up: true, tall: [61.9, 30.5] },
  { name: 'Inner cover', note: 'Keeps fingers off the board', wide: [76.5, 84.6], tall: [72.5, 21] },
  { name: 'Sliding lid', wide: [90, 31.2], up: true, tall: [74.9, 8] },
]
const clamp = (v) => Math.min(1, Math.max(0, v))

// Scroll position drives three steps: the CAD drawing, the same view as a render, then the parts pulled apart.
export default function Exploded() {
  const section = useRef(null)
  const canvas = useRef(null)
  const drawing = useRef(null)
  const [labels, setLabels] = useState(false)
  const [tall, setTall] = useState(() => window.matchMedia('(max-width: 700px)').matches)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const lay = tall ? 'tall' : 'wide'

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)')
    const change = () => setTall(mq.matches)
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (still) return
    const images = []
    let raf = 0
    let last = -1
    const src = (i) => `./render/${lay}-${String(i).padStart(2, '0')}.webp`
    const draw = () => {
      raf = 0
      const box = section.current.getBoundingClientRect()
      const p = clamp(-box.top / (box.height - window.innerHeight))
      drawing.current.style.clipPath = `inset(0 0 0 ${clamp((p - 0.04) / 0.2) * 100}%)`
      setLabels(p > 0.78)
      const want = Math.round(clamp((p - 0.28) / 0.48) * (FRAMES - 1))
      // Until every frame has arrived, show the nearest one that has.
      let i = want
      for (let d = 0; d < FRAMES; d += 1) {
        if (images[want - d]?.ready) { i = want - d; break }
        if (images[want + d]?.ready) { i = want + d; break }
      }
      if (!images[i]?.ready || i === last) return
      last = i
      const c = canvas.current
      c.width = images[i].naturalWidth
      c.height = images[i].naturalHeight
      c.getContext('2d').drawImage(images[i], 0, 0)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const load = () => {
      const order = [0, FRAMES - 1, ...Array.from({ length: FRAMES - 2 }, (_, i) => i + 1)]
      order.forEach((i) => {
        const im = new Image()
        images[i] = im
        im.onload = () => { im.ready = true; queue() }
        im.src = src(i)
      })
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load() } }, { rootMargin: '120% 0px' })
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
  }, [lay, still])

  return (
    <section className={`inside ${still ? 'is-still' : ''}`} id="inside" ref={section}>
      <div className="inside-pin">
        <div className="inside-head">
          <h2>What’s in the box.</h2>
          <p>The motor turns your deadbolt. The rest is there to power it, listen for your key and stay out of the way.</p>
        </div>
        <div className={`inside-stage ${labels || still ? 'show-labels' : ''}`}>
          {still
            ? <img className="inside-frame" src={`./render/${lay}-23.webp`} alt="" loading="lazy" />
            : <><canvas className="inside-frame" ref={canvas} aria-hidden="true" /><img className="inside-frame inside-drawing" ref={drawing} src={`./render/${lay}-drawing.webp`} alt="" loading="lazy" /></>}
          <ul aria-label="Parts, from the door outwards">
            {parts.map((p) => {
              const [x, y] = p[lay]
              return <li key={p.name} className={p.up ? 'up' : ''} style={{ left: `${x}%`, top: `${y}%`, '--line': `${p.line || 3}cqh` }}><b>{p.name}</b>{p.note && <span>{p.note}</span>}</li>
            })}
          </ul>
        </div>
        <small>V6 design, drawn and rendered from the same CAD file. The boards are laid out but not made yet.</small>
      </div>
    </section>
  )
}
