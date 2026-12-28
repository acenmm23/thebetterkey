import { useEffect, useRef, useState } from 'react'

const KEY_FRAMES = 24
const LOCK_FRAMES = 48 // the old thumb turn comes off the door, the plate screws on, the box pushes on, the lid slides open
const LID_SHUT = 37 / 47 // the last of those frames with the lid still closed
const SLOT_FRAMES = 26 // 14 to slide in, 12 to turn the key and pull the deadbolt
// Where the closed fob sits in the first key frame. fob-0.webp is this same crop, so the two can swap without a jump.
const FOB = { x: 0.3, y: 42 / 800, w: 350 / 900 }
// The same for the first keyhole frame: top left corner, width and angle of the fob, as shares of that picture.
const SLOT = { x: 0.9421, y: 0.4034, w: 0.1311, turn: 93 }
const clamp = (v) => Math.min(1, Math.max(0, v))
const part = (p, from, to) => clamp((p - from) / (to - from))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const src = (name, i) => `./render/${name}-${String(i).padStart(2, '0')}.webp?v=6`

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
// then it flies on, slides into the keyhole and turns the deadbolt. In between it is the real #fob from the demo.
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
    const lock = player(lockCanvas.current, 'lock', LOCK_FRAMES, queue)
    const key = player(keyCanvas.current, 'key', KEY_FRAMES, queue)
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
      lock.show(p < 0.64 ? part(p, 0, 0.58) : mix(1, LID_SHUT, part(p, 0.64, 0.74)))
      key.show(Math.min(part(p, 0.6, 0.74), 1 - part(p, 0.8, 0.93)))

      const closed = p > 0.94
      const stage = demo.getBoundingClientRect()
      const picture = hole.getBoundingClientRect()
      const middle = picture.top + picture.height / 2
      const gap = middle - stage.bottom
      const fall = clamp((view - stage.top) / (view - nav))
      const fly = clamp((view * 0.75 - stage.bottom) / (gap - view * 0.11))
      const push = clamp((view * 0.86 - middle) / (view * 0.14))
      const twist = clamp((view * 0.66 - middle) / (view * 0.3))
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
      slot.show((push * 13 + twist * 12) / 25)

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
          <h2>What’s in the box.</h2>
          <p>BetterKey for your door, and a fob for the key you already carry, in white or black. Your deadbolt stays. Only the inside thumb turn comes off.</p>
        </div>
        <div className="pieces-stage">
          <div className="lock-view" role="img" aria-label="A cutaway piece of door with a deadbolt. The old thumb turn comes off, a black plate screws on in its place, and the small white BetterKey box pushes onto the plate. Its lid slides up to reach two batteries.">
            {still ? <img src={src('lock', LOCK_FRAMES - 1)} alt="" /> : <canvas ref={lockCanvas} aria-hidden="true" />}
          </div>
          <img className="dark-key" src="./render/key-dark.webp?v=5" width="560" height="1120" alt="The same fob in black, on a second key" loading="lazy" />
          <div className="key-view" ref={keyBox} role="img" aria-label="The white two-button fob, whose two halves close around an ordinary house key">
            {still ? <img src={src('key', KEY_FRAMES - 1)} alt="" /> : <canvas ref={keyCanvas} aria-hidden="true" />}
          </div>
        </div>
        <small>V11 design, rendered from our CAD</small>
      </div>
    </section>
  )
}
