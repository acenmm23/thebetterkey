import { useEffect, useRef, useState } from 'react'

const FRAMES = 24
// x, y: where the part sits in the last frame, in percent of the picture. up: label goes above the part.
const parts = [
  { name: 'Door mount', note: 'Stays on the door', wide: [16.1, 66.9], tall: [68, 87] },
  { name: 'Adapter', note: 'Turns your deadbolt', wide: [25, 43.2], up: true, line: 24, tall: [52.1, 77] },
  { name: 'Housing', note: 'The box you can turn by hand', wide: [35.8, 76.2], tall: [70.4, 67] },
  { name: 'Gear motor', note: 'Does the turning', wide: [48.8, 71.7], line: 12, tall: [52.2, 56] },
  { name: 'Circuit board', note: 'Listens for your key', wide: [53, 33.1], up: true, tall: [67.3, 48.8] },
  { name: 'Battery holders', wide: [60.8, 80], tall: [61.4, 42] },
  { name: 'Two CR123A cells', note: 'Off-the-shelf batteries', wide: [68, 49.9], up: true, tall: [60, 33.5] },
  { name: 'Inner cover', note: 'Keeps fingers off the board', wide: [75, 85.9], tall: [69.7, 25] },
  { name: 'Sliding lid', note: 'Slides up to reach the batteries', wide: [88.8, 70.5], tall: [80, 10] },
]
const clamp = (v) => Math.min(1, Math.max(0, v))

// Scroll position drives three steps: the CAD drawing, the same view as a render, then the lid slides up and the parts pull apart.
export default function Exploded() {
  const section = useRef(null)
  const canvas = useRef(null)
  const drawing = useRef(null)
  const [labels, setLabels] = useState(false)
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
    const images = []
    let raf = 0
    let last = -1
    const src = (i) => `./render/${lay}-${String(i).padStart(2, '0')}.webp?v=2`
    const draw = () => {
      raf = 0
      const box = section.current.getBoundingClientRect()
      const p = clamp(-box.top / (box.height - window.innerHeight))
      drawing.current.style.clipPath = `inset(0 0 0 ${clamp((p - 0.04) / 0.2) * 100}%)`
      setLabels(p > 0.8)
      const want = Math.round(clamp((p - 0.26) / 0.54) * (FRAMES - 1))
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
            ? <img className="inside-frame" src={`./render/${lay}-23.webp?v=2`} alt="" loading="lazy" />
            : <><canvas className="inside-frame" ref={canvas} aria-hidden="true" /><img className="inside-frame inside-drawing" ref={drawing} src={`./render/${lay}-drawing.webp?v=2`} alt="" loading="lazy" /></>}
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
