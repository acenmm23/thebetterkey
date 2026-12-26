import { useEffect, useRef, useState } from 'react'

const FRAMES = 24
const SLOT_FRAMES = 14
// Where the closed fob sits in the first key frame. fob-0.webp is this same crop, so the two can swap without a jump.
const FOB = { x: 0.3, y: 42 / 800, w: 350 / 900 }
// The same for the first keyhole frame: top left corner, width and angle of the fob, as shares of that picture.
const SLOT = { x: 0.9421, y: 0.4034, w: 0.1311, turn: 93 }
const clamp = (v) => Math.min(1, Math.max(0, v))
const part = (p, from, to) => clamp((p - from) / (to - from))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const src = (name, i) => `./render/${name}-${String(i).padStart(2, '0')}.webp?v=4`

function player(canvas, name, count, queue) {
  const images = []
  let last = -1
  return {
    load() {
      const order = [0, count - 1, ...Array.from({ length: count - 2 }, (_, i) => i + 1)]
      order.forEach((i) => {
        const im = new Image()
        images[i] = im
        im.onload = () => { im.ready = true; queue() }
        im.src = src(name, i)
      })
    },
    show(t) {
      const want = Math.round(t * (count - 1))
      // Until every frame has arrived, show the nearest one that has.
      let i = want
      for (let d = 0; d < count; d += 1) {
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

// One key, followed down the page: the fob closes around it here, it drops into the demo to be pressed,
// then it flies on and slides into the keyhole. In between it is the real #fob from the demo.
export default function Journey() {
  const section = useRef(null)
  const pin = useRef(null)
  const lockCanvas = useRef(null)
  const keyBox = useRef(null)
  const keyCanvas = useRef(null)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (still) return
    const fob = document.getElementById('fob')
    const layer = fob.parentElement
    const demo = document.getElementById('try')
    const hole = document.getElementById('keyhole')
    let raf = 0
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const lock = player(lockCanvas.current, 'lock', FRAMES, queue)
    const key = player(keyCanvas.current, 'key', FRAMES, queue)
    const slot = player(hole, 'slot', SLOT_FRAMES, queue)

    // Moves the fob from pose a to pose b. A pose is the middle of the fob on screen, its width and its angle.
    const place = (a, b, t, tilt = 0) => {
      const home = layer.getBoundingClientRect()
      const w = mix(a.w, b.w, t)
      const turn = mix(a.turn, b.turn, t) + tilt
      const r = turn * Math.PI / 180
      const x = mix(a.x, b.x, t) - w * (Math.cos(r) / 2 - Math.sin(r))
      const y = mix(a.y, b.y, t) - w * (Math.sin(r) / 2 + Math.cos(r))
      fob.style.transform = `translate(${x - home.left - fob.offsetLeft}px, ${y - home.top - fob.offsetTop}px) scale(${w / fob.offsetWidth}) rotate(${turn}deg)`
    }

    function draw() {
      raf = 0
      const view = window.innerHeight
      const nav = parseFloat(getComputedStyle(pin.current).top)
      const box = section.current.getBoundingClientRect()
      const p = clamp((nav - box.top) / (box.height - pin.current.offsetHeight))
      lock.show(part(p, 0, 0.42))
      key.show(Math.min(part(p, 0.32, 0.56), 1 - part(p, 0.7, 0.92)))

      const closed = p > 0.94
      const stage = demo.getBoundingClientRect()
      const picture = hole.getBoundingClientRect()
      const middle = picture.top + picture.height / 2
      const gap = middle - stage.bottom
      const fall = clamp((view - stage.top) / (view - nav))
      const fly = clamp((view * 0.7 - stage.bottom) / (view * 0.1 + gap))
      const push = part(middle, view * 0.58, view * 0.36)
      const landed = fall >= 1 && fly <= 0
      const inHole = fly >= 1

      keyCanvas.current.style.opacity = closed ? 0 : 1
      hole.style.opacity = inHole ? 1 : 0
      fob.style.opacity = closed && !inHole ? 1 : 0
      fob.style.pointerEvents = closed && fall > 0.9 && fly <= 0 ? '' : 'none'
      fob.toggleAttribute('data-moving', !landed)
      fob.style.setProperty('--landed', Math.min(fall, 1 - part(fly, 0, 0.5)))
      fob.style.setProperty('--side', part(fly, 0.35, 0.75))
      // The photo cuts the key off at its bottom edge until the key lifts away.
      layer.style.setProperty('--below', fly <= 0 ? '0px' : `${-fob.offsetWidth * 2 * part(fly, 0, 0.12) - (fly > 0.12 ? view * 3 : 0)}px`)
      slot.show(push)

      const home = layer.getBoundingClientRect()
      const rest = { x: home.left + fob.offsetLeft + fob.offsetWidth / 2, y: home.top + fob.offsetTop + fob.offsetWidth, w: fob.offsetWidth, turn: 0 }
      if (!closed || landed || inHole) fob.style.transform = ''
      else if (fly > 0) {
        const r = SLOT.turn * Math.PI / 180
        const w = picture.width * SLOT.w
        place(rest, {
          x: picture.left + picture.width * SLOT.x + w * (Math.cos(r) / 2 - Math.sin(r)),
          y: picture.top + picture.height * SLOT.y + w * (Math.sin(r) / 2 + Math.cos(r)),
          w, turn: SLOT.turn,
        }, ease(fly))
      } else {
        const from = keyBox.current.getBoundingClientRect()
        const lifted = nav - pin.current.getBoundingClientRect().top // how far the pinned view has scrolled away
        const w = from.width * FOB.w
        place({ x: from.left + from.width * FOB.x + w / 2, y: from.top + lifted + from.height * FOB.y + w, w, turn: 0 }, rest, ease(fall), Math.sin(fall * Math.PI) * 7)
      }
    }

    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); lock.load(); key.load(); slot.load() } }, { rootMargin: '120% 0px' })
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
  }, [still])

  return (
    <section className={`pieces ${still ? 'is-still' : ''}`} id="pieces" ref={section}>
      <div className="pieces-pin" ref={pin}>
        <div className="pieces-head">
          <h2>One for the door. One for your key.</h2>
          <p>BetterKey goes over the deadbolt you already have. The fob closes around the key you already carry.</p>
        </div>
        <div className="pieces-stage">
          <div className="lock-view" role="img" aria-label="The finished BetterKey lock, a small white rounded box">
            {still ? <img src={src('lock', FRAMES - 1)} alt="" /> : <canvas ref={lockCanvas} aria-hidden="true" />}
          </div>
          <div className="key-view" ref={keyBox} role="img" aria-label="The white two-button fob, whose two halves close around an ordinary house key">
            {still ? <img src={src('key', FRAMES - 1)} alt="" /> : <canvas ref={keyCanvas} aria-hidden="true" />}
          </div>
        </div>
        <small>V11 design, rendered from our CAD. Simplified.</small>
      </div>
    </section>
  )
}
