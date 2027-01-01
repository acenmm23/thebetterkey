import { Lock, LockOpen, RotateCcw, RotateCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// One door, one story. An empty fob takes your key, the lid hooks on and slides shut, two screws hold it and the battery door covers them. Then scroll fits BetterKey, stops so the button can be pressed, then swings round and turns the key.
const FRAMES = 94
const PRESS = 37 // the frame the button demo stops on: fitted, lid shut
const OPEN_FRAMES = 84
const OPEN = 0.28 // the share of the scroll the fob opening takes; everything after it runs on its own 0 to 1
const W = 1404, H = 960
// Where the extra pictures for the demo sit inside a scene frame, in pixels: x, y, width, height.
const BOX_AT = [535, 180, 641, 674]
const BOLT_AT = [207, 322, 289, 561]
// Phones get two-thirds size copies from render/m/, so they download and unpack far less. Boxes printed by phone1.py.
const PHONE = { w: 936, h: 640, box: [354, 118, 432, 454], bolt: [136, 212, 197, 379] }
const onPhone = () => Math.min(window.screen.width, window.screen.height) < 600
// Where the closed fob sits in the last opening frame. fob-0.webp is this same crop, so the two can swap without a jump.
const FOB = { x: 0.31928, y: 0.12108, w: 0.35319 }
// The same for the frame where the key reaches the keyhole: top left corner, width and angle of the fob, as shares of that picture.
const HOLE = { x: 0.0913, y: 0.6162, w: 0.1453, turn: -90.92 }
const STEPS = 24 // a quarter turn, 3.75 degrees at a time
const ROUND = 96 // steps in a full turn of the box
// How the front of the box sits in the picture at the button stop, so a drag can follow the finger round it.
// The middle of its face in pixels, then where one unit (100 mm) along its own x and y goes. All printed by door10.py.
const FACE = { x: 939.2, y: 528.6, ax: 434.2, ay: -71, bx: 4, by: -610.9 }
const onFace = (deg, radius) => {
  const c = Math.cos(deg * Math.PI / 180) * radius
  const n = Math.sin(deg * Math.PI / 180) * radius
  return [FACE.x + c * FACE.ax + n * FACE.bx, FACE.y + c * FACE.ay + n * FACE.by]
}
const faceAngle = (x, y) => {
  const dx = x - FACE.x, dy = y - FACE.y
  const det = FACE.ax * FACE.by - FACE.bx * FACE.ay
  return Math.atan2((FACE.ax * dy - FACE.ay * dx) / det, (dx * FACE.by - dy * FACE.bx) / det) * 180 / Math.PI
}
const RIM = 0.6 // the turning track runs just outside the box
const TOP = 45 // the grip starts at the upper right corner and follows the box round to the lower right one
const track = (from, to) => Array.from({ length: 31 }, (_, i) => onFace(mix(from, to, i / 30), RIM).map((v) => v.toFixed(1)).join(' ')).join(' L ')
const STOP = [0.62, 0.77] // the part of the door scene where the button works
const GATE = STOP.map((v) => OPEN + v * (1 - OPEN)) // the same, as a share of the whole scroll

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v) => Math.min(1, Math.max(0, v))
const part = (p, from, to) => clamp((p - from) / (to - from))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const wrap = (n) => ((n % ROUND) + ROUND) % ROUND
const src = (name, i, dir = '') => `./render/${dir}${name}-${String(i).padStart(2, '0')}.webp?v=12`

function frameAt(p) {
  if (p < 0.36) return mix(0, 47, part(p, 0, 0.34))
  if (p < STOP[1]) return mix(47, PRESS, part(p, 0.37, 0.44))
  if (p < 0.87) return p === STOP[1] ? PRESS : mix(48, 67, part(p, STOP[1], 0.865))
  if (p < 0.93) return mix(68, 81, part(p, 0.87, 0.925))
  return mix(81, 93, part(p, 0.93, 0.98))
}

function pictures(name, order, ready, dir, rush) {
  const images = []
  return {
    images,
    load() {
      if (images.length) return
      order.forEach((i) => {
        const im = new Image()
        if (rush) im.fetchPriority = 'high'
        images[i] = im
        im.onload = () => { im.ready = true; ready() }
        im.src = src(name, i, dir)
      })
    },
    // Until every frame has arrived, use the nearest one that has.
    near(want) {
      for (let d = 0; d < 48; d += 1) {
        if (images[want - d]?.ready) return want - d
        if (images[want + d]?.ready) return want + d
      }
      return -1
    },
  }
}

// Coarse steps first, so a fast scroll already has something close to show.
function spread(count, first = []) {
  const order = new Set(first)
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < count; i += step) order.add(i)
  return [...order]
}

const HEADS = [
  ['Keep your key.', 'The key you already carry fits inside BetterKey. No new key. No replacement lock.'],
  ['What’s in the box.', 'BetterKey for your door, and a fob for the key you already carry, in white or black. Your deadbolt stays. It runs on two CR123A batteries, designed to last.'],
  ['Go on, press it.', 'From outside, the long button unlocks and the short one locks. From inside, take hold of the box and turn it.'],
  ['Your key still works like a key.', 'Same key, same keyhole. BetterKey stays still on the other side of the door.'],
]
const Head = ({ n, on = true }) => <div className={`pieces-head ${on ? 'is-on' : ''}`}><h2>{HEADS[n][0]}</h2><p>{HEADS[n][1]}</p></div>
const Sides = () => <><span className="side side-out">Outside</span><span className="side side-in">Inside</span></>

export default function Journey() {
  const section = useRef(null)
  const pin = useRef(null)
  const stage = useRef(null)
  const sceneCanvas = useRef(null)
  const keyBox = useRef(null)
  const keyCanvas = useRef(null)
  const fobRef = useRef(null)
  const [still] = useState(reduced)
  const [head, setHead] = useState(still ? 2 : 0)

  // One bolt, two ways to move it. The key's motor moves the bolt and leaves the box still.
  // Turning by hand moves the bolt and the whole box, so the box keeps its own angle.
  const [lock, setLock] = useState({ pos: 0, box: 0 })
  const [goal, setGoal] = useState({ to: 0, by: 'motor' })
  const [pressed, setPressed] = useState(null)
  const [lit, setLit] = useState(false)
  const downAt = useRef(0)
  const grab = useRef(null)
  const [tried, setTried] = useState(false)
  const live = useRef(lock)
  const redraw = useRef(() => {})
  const { pos, box } = lock

  useEffect(() => { live.current = lock; redraw.current() }, [lock])
  useEffect(() => {
    const away = goal.by === 'reset' && wrap(box) !== 0
    if (goal.by === 'held') return
    if (pos === goal.to && !away) return
    const id = setTimeout(() => setLock((l) => {
      const step = still ? goal.to - l.pos : Math.sign(goal.to - l.pos)
      const turned = wrap(l.box)
      const back = turned === 0 ? 0 : turned > ROUND / 2 ? 1 : -1
      return { pos: l.pos + step, box: goal.by === 'hand' ? l.box + step : goal.by === 'reset' ? l.box + back : l.box }
    }), { hand: 9, motor: 17, reset: 5 }[goal.by])
    return () => clearTimeout(id)
  }, [pos, box, goal, still])

  // The light stays on while the motor runs, then goes out.
  useEffect(() => {
    if (!lit || goal.by === 'motor' && pos !== goal.to) return
    const id = setTimeout(() => setLit(false), 450)
    return () => clearTimeout(id)
  }, [lit, pos, goal])

  const down = (which) => { downAt.current = performance.now(); setPressed(which); setLit(true) }
  // Even a very quick tap shows the button going all the way in.
  const up = () => setTimeout(() => setPressed(null), Math.max(0, 130 - (performance.now() - downAt.current)))
  const press = (which, e) => {
    if (!e.detail) { down(which); up() } // from the keyboard there is no pointer to hold it down
    setTried(true)
    setLit(true)
    setGoal({ to: which === 'lock' ? 0 : STEPS, by: 'motor' })
  }

  // Turning by hand. The box follows the finger round its own middle, seen at the angle of the picture.
  const angleAt = (e) => {
    const c = sceneCanvas.current.getBoundingClientRect()
    return faceAngle((e.clientX - c.left) / c.width * W, (e.clientY - c.top) / c.height * H)
  }
  const hold = (e) => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    grab.current = { last: angleAt(e), swept: 0, pos, box, moved: false }
    setGoal({ to: pos, by: 'held' })
  }
  const drag = (e) => {
    const g = grab.current
    if (!g) return
    const now = angleAt(e)
    g.swept += ((g.last - now + 540) % 360) - 180 // clockwise is positive
    g.last = now
    if (Math.abs(g.swept) > 2) g.moved = true
    const to = Math.min(STEPS, Math.max(0, Math.round(g.pos + g.swept / 3.75)))
    if (to !== live.current.pos) setLock({ pos: to, box: g.box + to - g.pos })
  }
  const release = (e) => {
    const g = grab.current
    if (!g) return
    grab.current = null
    const at = live.current.pos
    const tap = !g.moved && e.type === 'pointerup'
    setGoal({ to: (tap ? g.pos < STEPS / 2 : at >= STEPS / 2) ? STEPS : 0, by: 'hand' })
  }
  const hand = { onPointerDown: hold, onPointerMove: drag, onPointerUp: release, onPointerCancel: release }

  useEffect(() => {
    const fob = fobRef.current
    const root = stage.current
    let raf = 0
    let at = still ? 0.7 : null // where the picture is; it eases after the scroll position
    let then = 0
    let shown = ''
    let keyShown = -1
    let stageHead = still ? 2 : 0
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const phone = onPhone()
    const dir = phone ? 'm/' : ''
    const [cw, ch, boxAt, boltAt] = phone ? [PHONE.w, PHONE.h, PHONE.box, PHONE.bolt] : [W, H, BOX_AT, BOLT_AT]
    sceneCanvas.current.width = cw
    sceneCanvas.current.height = ch
    const scene = pictures('scene', spread(FRAMES, [0, PRESS, 47, 67, 93]), queue, dir)
    const turns = pictures('turn', spread(ROUND, []).filter((i) => i > 0), queue, dir)
    const bolts = pictures('pull', [12, 6, 3, 9, 1, 2, 4, 5, 7, 8, 10, 11], queue, dir, true)
    const opening = pictures('open', spread(OPEN_FRAMES, [0, OPEN_FRAMES - 1]), queue, dir)
    const ctx = sceneCanvas.current.getContext('2d')

    function paint(frame) {
      const i = scene.near(frame)
      if (i < 0) return
      const demo = i === PRESS
      const turn = demo ? wrap(live.current.box) : 0
      const pull = demo ? Math.round(live.current.pos / 2) : 0
      const t = turns.images[turn]?.ready ? turn : 0
      const b = pull ? Math.max(0, bolts.near(pull)) : 0
      const key = `${i} ${t} ${b}`
      if (key === shown) return
      shown = key
      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(scene.images[i], 0, 0)
      if (t) { ctx.clearRect(...boxAt); ctx.drawImage(turns.images[t], boxAt[0], boxAt[1]) }
      if (b) { ctx.clearRect(...boltAt); ctx.drawImage(bolts.images[b], boltAt[0], boltAt[1]) }
    }

    // Moves the fob from pose a to pose b. A pose is the middle of the fob in the stage, its width and its angle.
    const place = (a, b, t, lift = 0) => {
      const w = mix(a.w, b.w, t)
      const turn = mix(a.turn, b.turn, t)
      const r = turn * Math.PI / 180
      const x = mix(a.x, b.x, t) - w * (Math.cos(r) / 2 - Math.sin(r))
      const y = mix(a.y, b.y, t) - lift - w * (Math.sin(r) / 2 + Math.cos(r))
      fob.style.transform = `translate(${x - fob.offsetLeft}px, ${y - fob.offsetTop}px) scale(${w / fob.offsetWidth}) rotate(${turn}deg)`
    }

    function draw(now) {
      raf = 0
      if (still) { paint(PRESS); return }
      const nav = parseFloat(getComputedStyle(pin.current).top)
      const area = section.current.getBoundingClientRect()
      const want = clamp((nav - area.top) / (area.height - pin.current.offsetHeight))
      const seen = area.top < window.innerHeight && area.bottom > 0
      if (at === null || !seen) at = want
      const dt = Math.min(64, now - then || 16)
      then = now
      let next = mix(at, want, 1 - Math.exp(-dt / 85))
      if (Math.abs(next - want) < 0.0004) next = want
      // Before the story moves on, the box and bolt go back to where the next frame expects them.
      const busy = live.current.pos !== 0 || wrap(live.current.box) !== 0
      if (busy && at >= GATE[0] && at <= GATE[1] && (next < GATE[0] || next > GATE[1])) {
        next = Math.min(GATE[1], Math.max(GATE[0], next))
        setGoal((g) => g.by === 'reset' ? g : { to: 0, by: 'reset' })
      }
      at = next
      if (at !== want) queue()

      const start = part(at, 0, OPEN)
      const p = part(at, OPEN, 1)
      paint(Math.round(frameAt(p)))
      if (at > 0) bolts.load() // small, and a press has to move the bolt even if someone jumps straight here
      if (p > 0.35) turns.load()

      const k = opening.near(Math.round(part(start, 0.04, 0.8) * (OPEN_FRAMES - 1)))
      if (k >= 0 && k !== keyShown) {
        keyShown = k
        const c = keyCanvas.current
        c.width = opening.images[k].naturalWidth
        c.height = opening.images[k].naturalHeight
        c.getContext('2d').drawImage(opening.images[k], 0, 0)
      }

      const loose = p > 0.575 // the key is now the real, clickable one
      const inDoor = p >= 0.87
      const ready = p >= STOP[0] && p <= STOP[1]
      const swing = ease(part(p, STOP[1], 0.865))
      root.style.setProperty('--in', ease(part(start, 0.82, 1)))
      root.style.setProperty('--go', swing)
      root.style.setProperty('--dark', Math.min(part(p, 0, 0.04), 1 - part(p, 0.55, 0.59)))
      root.style.setProperty('--press', Math.min(part(p, 0.6, 0.63), 1 - part(p, STOP[1], 0.785)))
      root.style.setProperty('--ends', part(p, 0.84, 0.87))
      root.toggleAttribute('data-press', ready)
      keyCanvas.current.style.opacity = loose ? 0 : 1
      fob.style.opacity = loose && !inDoor ? 1 : 0
      fob.style.setProperty('--side', part(swing, 0.45, 0.9))

      const home = root.getBoundingClientRect()
      const rest = { x: fob.offsetLeft + fob.offsetWidth / 2, y: fob.offsetTop + fob.offsetWidth, w: fob.offsetWidth, turn: 0 }
      if (!loose || inDoor || ready) fob.style.transform = ''
      else if (p > STOP[1]) {
        const c = sceneCanvas.current.getBoundingClientRect()
        const w = c.width * HOLE.w
        const r = HOLE.turn * Math.PI / 180
        place(rest, {
          x: c.left - home.left + c.width * HOLE.x + w * (Math.cos(r) / 2 - Math.sin(r)),
          y: c.top - home.top + c.height * HOLE.y + w * (Math.sin(r) / 2 + Math.cos(r)),
          w, turn: HOLE.turn,
        }, swing, Math.sin(swing * Math.PI) * home.height * 0.06)
      } else {
        const from = keyBox.current.getBoundingClientRect()
        const w = from.width * FOB.w
        place({ x: from.left - home.left + from.width * FOB.x + w / 2, y: from.top - home.top + from.height * FOB.y + w, w, turn: 0 }, rest, ease(part(p, 0.575, STOP[0])))
      }

      const h = start < 0.9 ? 0 : p < 0.59 ? 1 : p < 0.8 ? 2 : 3
      if (h !== stageHead) { stageHead = h; setHead(h) }
    }

    redraw.current = queue
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      if (still) { bolts.load(); scene.load(); turns.load() } else { opening.load(); scene.load() }
    }, { rootMargin: '120% 0px' })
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

  const moving = goal.by !== 'held' && pos !== goal.to
  const state = pos === 0 ? 'Locked' : pos === STEPS ? 'Unlocked' : moving && goal.to === 0 ? 'Locking' : moving ? 'Unlocking' : 'Part way'
  const open = pos >= STEPS / 2
  const grip = onFace(TOP - pos * 3.75, RIM)
  const tip = open ? TOP : TOP - 90 // the arrow points to where the box can go next
  const barb = (off, radius) => onFace(tip + (open ? -off : off), radius).join(' ')
  const Turn = open ? RotateCcw : RotateCw
  const demo = (
    <div className="pieces-stage" ref={stage} style={still ? { '--press': 1, '--dark': 0 } : undefined} data-press={still ? '' : undefined}>
      <div className="lock-view">
        <canvas ref={sceneCanvas} width={W} height={H} role="img" aria-label="A piece sawn out of a painted wooden door, with a deadbolt. The old thumb turn comes off, two screws hold a black plate in its place, and the small white BetterKey box pushes on until a spring latch in the plate catches it. Its lid slides up to reach two batteries. Then the door swings round, and a key wearing the BetterKey fob turns the bolt from outside." />
        {!still && <Sides />}
        <div className={`hand ${tried || pos ? '' : 'is-untried'}`}>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <path className="hand-track" d={`M ${track(TOP, TOP - 90)}`} />
            {pos > 0 && <path className="hand-done" d={`M ${track(TOP, TOP - pos * 3.75)}`} />}
            <path className={`hand-tip ${open ? 'is-open' : ''}`} d={`M ${barb(5, RIM - 0.032)} L ${barb(0, RIM)} L ${barb(5, RIM + 0.032)}`} />
          </svg>
          <div className="hand-box" {...hand} />
          <span className="hand-grip" {...hand} style={{ left: `${grip[0] / W * 100}%`, top: `${grip[1] / H * 100}%` }}><Turn size={20} strokeWidth={2.4} aria-hidden="true" /></span>
          <input type="range" min="0" max={STEPS} step="4" value={pos} aria-label="Turn BetterKey by hand" aria-valuetext={`${Math.round(pos * 3.75)} degrees, ${state.toLowerCase()}`} onChange={(e) => setGoal({ to: +e.target.value, by: 'hand' })} />
          <span className={`hand-state ${open ? 'is-open' : ''}`} role="status">{open ? <LockOpen size={17} aria-hidden="true" /> : <Lock size={17} aria-hidden="true" />}{state}</span>
        </div>
      </div>
      {!still && <img className="dark-key" src="./render/key-dark.webp?v=12" srcSet="./render/m/key-dark.webp?v=12 360w, ./render/key-dark.webp?v=12 560w" sizes="60px" width="560" height="1120" alt="The same fob in black, on a second key" loading="lazy" />}
      {!still && <div className="key-view" ref={keyBox} role="img" aria-label="An empty white fob lying open. A brass house key drops in, the lid hooks on at the top and slides shut, two screws go in at the bottom, the battery door slides over them, and the fob turns to show its two buttons"><canvas ref={keyCanvas} aria-hidden="true" /></div>}
      <span className="side press-out">Outside</span><span className="side press-in">Inside</span>
      <div className={`fob ${tried ? '' : 'is-untried'} ${pressed ? `press-${pressed}` : ''}`} ref={fobRef}>
        {[true, pressed === 'unlock', pressed === 'lock', lit && !pressed].map((on, i) => <img key={i} src={`./render/fob-${i}.webp?v=12`} srcSet={`./render/m/fob-${i}.webp?v=12 360w, ./render/fob-${i}.webp?v=12 560w`} sizes="(max-width: 900px) 118px, 190px" width="560" height="1120" alt="" loading="lazy" className={on ? 'is-on' : ''} />)}
        <img className="fob-side" src="./render/fob-side.webp?v=12" srcSet="./render/m/fob-side.webp?v=12 360w, ./render/fob-side.webp?v=12 560w" sizes="(max-width: 900px) 118px, 190px" width="560" height="1120" alt="" loading="lazy" />
        <i className={`fob-glow ${lit ? 'is-on' : ''}`} />
        {['unlock', 'lock'].map((w) => <button key={w} type="button" className={`fob-${w}`} onPointerDown={(e) => { if (!e.button) down(w) }} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onClick={(e) => press(w, e)}><span className="sr-only">{w === 'unlock' ? 'Unlock' : 'Lock'}</span></button>)}
      </div>
    </div>
  )
  const note = <small>Shown with a KW1 house key.</small>

  if (still) return (
    <section className="pieces is-still" id="pieces" ref={section}>
      <div className="pieces-pin" ref={pin}>
        <Head n={0} /><img className="still-frame still-open" src={src('open', 13)} width="960" height="900" alt="An open, empty fob with a brass house key about to go in" />
        <Head n={1} /><img className="still-frame" src={src('scene', 0)} width={W} height={H} alt="The old thumb turn on a piece of door, with the BetterKey plate and box lined up in front of it" />
        <div id="try"><Head n={2} /></div>{demo}
        <Head n={3} /><div className="still-frame"><img src={src('scene', 93)} width={W} height={H} alt="The door seen edge-on, with a key turned in the outside keyhole and BetterKey on the inside" /><Sides /></div>
        {note}
      </div>
    </section>
  )
  return (
    <section className="pieces" id="pieces" ref={section}>
      <span className="try-stop" id="try" />
      <div className="pieces-pin" ref={pin}>
        <div className="pieces-heads">{HEADS.map((_, n) => <Head key={n} n={n} on={n === head} />)}</div>
        {demo}
        {note}
      </div>
    </section>
  )
}
