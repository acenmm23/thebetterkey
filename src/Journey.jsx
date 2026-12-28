import { useEffect, useRef, useState } from 'react'

// One door, one story. Scroll fits BetterKey, stops so the button can be pressed, then swings round and turns the key.
const FRAMES = 94
const PRESS = 37 // the frame the button demo stops on: fitted, lid shut
const KEY_FRAMES = 24
const W = 1404, H = 960
// Where the extra pictures for the demo sit inside a scene frame, in pixels: x, y, width, height.
const BOX_AT = [535, 180, 641, 674]
const BOLT_AT = [232, 335, 238, 397]
// Where the closed fob sits in the first key frame. fob-0.webp is this same crop, so the two can swap without a jump.
const FOB = { x: 0.3, y: 42 / 800, w: 350 / 900 }
// The same for the frame where the key reaches the keyhole: top left corner, width and angle of the fob, as shares of that picture.
const HOLE = { x: 0.0939, y: 0.6199, w: 0.1453, turn: -90.92 }
const STEPS = 12 // a quarter turn, 7.5 degrees at a time
const STOP = [0.62, 0.77] // the part of the scroll where the button works

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v) => Math.min(1, Math.max(0, v))
const part = (p, from, to) => clamp((p - from) / (to - from))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const wrap = (n) => ((n % 48) + 48) % 48
const src = (name, i) => `./render/${name}-${String(i).padStart(2, '0')}.webp?v=8`

function frameAt(p) {
  if (p < 0.36) return mix(0, 47, part(p, 0, 0.34))
  if (p < STOP[1]) return mix(47, PRESS, part(p, 0.37, 0.44))
  if (p < 0.87) return p === STOP[1] ? PRESS : mix(48, 67, part(p, STOP[1], 0.865))
  if (p < 0.93) return mix(68, 81, part(p, 0.87, 0.925))
  return mix(81, 93, part(p, 0.93, 0.98))
}

function pictures(name, order, ready) {
  const images = []
  return {
    images,
    load() {
      if (images.length) return
      order.forEach((i) => {
        const im = new Image()
        images[i] = im
        im.onload = () => { im.ready = true; ready() }
        im.src = src(name, i)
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
  ['What’s in the box.', 'BetterKey for your door, and a fob for the key you already carry, in white or black. Your deadbolt stays. It runs on two CR123A batteries, designed to last.'],
  ['Go on, press it.', 'The long button unlocks and the short one locks. From inside, you can also turn the whole box by hand.'],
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
  const [head, setHead] = useState(still ? 1 : 0)

  // One bolt, two ways to move it. The key's motor moves the bolt and leaves the box still.
  // Turning by hand moves the bolt and the whole box, so the box keeps its own angle.
  const [lock, setLock] = useState({ pos: 0, box: 0 })
  const [goal, setGoal] = useState({ to: 0, by: 'motor' })
  const [pressed, setPressed] = useState(null)
  const [tried, setTried] = useState(false)
  const live = useRef(lock)
  const redraw = useRef(() => {})
  const { pos, box } = lock

  useEffect(() => { live.current = lock; redraw.current() }, [lock])
  useEffect(() => {
    const away = goal.by === 'reset' && wrap(box) !== 0
    if (pos === goal.to && !away) return
    const id = setTimeout(() => setLock((l) => {
      const step = still ? goal.to - l.pos : Math.sign(goal.to - l.pos)
      const turned = wrap(l.box)
      const back = turned === 0 ? 0 : turned > 24 ? 1 : -1
      return { pos: l.pos + step, box: goal.by === 'hand' ? l.box + step : goal.by === 'reset' ? l.box + back : l.box }
    }), { hand: 14, motor: 34, reset: 9 }[goal.by])
    return () => clearTimeout(id)
  }, [pos, box, goal, still])

  const press = (which) => {
    setTried(true)
    setPressed(which)
    setTimeout(() => setPressed(null), 180)
    setGoal({ to: which === 'lock' ? 0 : STEPS, by: 'motor' })
  }
  const settle = () => setGoal((g) => g.by === 'hand' ? { to: g.to < STEPS / 2 ? 0 : STEPS, by: 'hand' } : g)

  useEffect(() => {
    const fob = fobRef.current
    const root = stage.current
    let raf = 0
    let at = still ? 0.7 : null // where the picture is; it eases after the scroll position
    let then = 0
    let shown = ''
    let keyShown = -1
    let stageHead = still ? 1 : 0
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const scene = pictures('scene', spread(FRAMES, [0, PRESS, 47, 67, 93]), queue)
    const turns = pictures('turn', spread(48, []).filter((i) => i > 0), queue)
    const bolts = pictures('pull', [6, 3, 1, 2, 4, 5], queue)
    const keys = pictures('key', spread(KEY_FRAMES, [0, KEY_FRAMES - 1]), queue)
    const ctx = sceneCanvas.current.getContext('2d')

    function paint(frame) {
      const i = scene.near(frame)
      if (i < 0) return
      const demo = i === PRESS
      const turn = demo ? wrap(live.current.box) : 0
      const pull = demo ? Math.round(live.current.pos / 2) : 0
      const t = turns.images[turn]?.ready ? turn : 0
      const b = bolts.images[pull]?.ready ? pull : 0
      const key = `${i} ${t} ${b}`
      if (key === shown) return
      shown = key
      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(scene.images[i], 0, 0)
      if (t) { ctx.clearRect(...BOX_AT); ctx.drawImage(turns.images[t], BOX_AT[0], BOX_AT[1]) }
      if (b) { ctx.clearRect(...BOLT_AT); ctx.drawImage(bolts.images[b], BOLT_AT[0], BOLT_AT[1]) }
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
      if (busy && at >= STOP[0] && at <= STOP[1] && (next < STOP[0] || next > STOP[1])) {
        next = Math.min(STOP[1], Math.max(STOP[0], next))
        setGoal((g) => g.by === 'reset' ? g : { to: 0, by: 'reset' })
      }
      at = next
      if (at !== want) queue()

      paint(Math.round(frameAt(at)))
      if (at > 0.35) { turns.load(); bolts.load() }

      const k = keys.near(Math.round(Math.min(part(at, 0.4, 0.48), 1 - part(at, 0.5, 0.57)) * (KEY_FRAMES - 1)))
      if (k >= 0 && k !== keyShown) {
        keyShown = k
        const c = keyCanvas.current
        c.width = keys.images[k].naturalWidth
        c.height = keys.images[k].naturalHeight
        c.getContext('2d').drawImage(keys.images[k], 0, 0)
      }

      const loose = at > 0.575 // the key is now the real, clickable one
      const inDoor = at >= 0.87
      const ready = at >= STOP[0] && at <= STOP[1]
      const swing = ease(part(at, STOP[1], 0.865))
      root.style.setProperty('--go', swing)
      root.style.setProperty('--dark', 1 - part(at, 0.55, 0.59))
      root.style.setProperty('--press', Math.min(part(at, 0.6, 0.63), 1 - part(at, STOP[1], 0.785)))
      root.style.setProperty('--ends', part(at, 0.84, 0.87))
      root.toggleAttribute('data-press', ready)
      keyCanvas.current.style.opacity = loose ? 0 : 1
      fob.style.opacity = loose && !inDoor ? 1 : 0
      fob.style.setProperty('--side', part(swing, 0.45, 0.9))

      const home = root.getBoundingClientRect()
      const rest = { x: fob.offsetLeft + fob.offsetWidth / 2, y: fob.offsetTop + fob.offsetWidth, w: fob.offsetWidth, turn: 0 }
      if (!loose || inDoor || ready) fob.style.transform = ''
      else if (at > STOP[1]) {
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
        place({ x: from.left - home.left + from.width * FOB.x + w / 2, y: from.top - home.top + from.height * FOB.y + w, w, turn: 0 }, rest, ease(part(at, 0.575, STOP[0])))
      }

      const h = at < 0.59 ? 0 : at < 0.8 ? 1 : 2
      if (h !== stageHead) { stageHead = h; setHead(h) }
    }

    redraw.current = queue
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      if (still) { scene.load(); turns.load(); bolts.load() } else { scene.load(); keys.load() }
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

  const state = pos === 0 ? 'Locked' : pos === STEPS ? 'Unlocked' : 'Turning'
  const demo = (
    <div className="pieces-stage" ref={stage} style={still ? { '--press': 1, '--dark': 0 } : undefined} data-press={still ? '' : undefined}>
      <div className="lock-view">
        <canvas ref={sceneCanvas} width={W} height={H} role="img" aria-label="A cutaway piece of door with a deadbolt. The old thumb turn comes off, a black plate screws on, and the small white BetterKey box pushes onto it. Its lid slides up to reach two batteries. Then the door swings round, and a key wearing the BetterKey fob turns the bolt from outside." />
        {!still && <Sides />}
      </div>
      {!still && <img className="dark-key" src="./render/key-dark.webp?v=5" width="560" height="1120" alt="The same fob in black, on a second key" loading="lazy" />}
      {!still && <div className="key-view" ref={keyBox} role="img" aria-label="The white two-button fob, whose two halves close around an ordinary house key"><canvas ref={keyCanvas} aria-hidden="true" /></div>}
      <div className={`fob ${tried ? '' : 'is-untried'} ${pressed ? `press-${pressed}` : ''}`} ref={fobRef}>
        {[null, 'unlock', 'lock'].map((s, i) => <img key={i} src={`./render/fob-${i}.webp?v=3`} width="560" height="1120" alt="" style={{ opacity: s === pressed ? 1 : 0 }} />)}
        <img className="fob-side" src="./render/fob-side.webp?v=8" width="560" height="1120" alt="" />
        <button type="button" className="fob-unlock" onClick={() => press('unlock')}><span className="sr-only">Unlock</span></button>
        <button type="button" className="fob-lock" onClick={() => press('lock')}><span className="sr-only">Lock</span></button>
      </div>
      <label className="turn" style={{ '--p': pos / STEPS, '--a': `${box * 7.5}deg` }}>
        <span className="turn-fill" />
        <span className="turn-text">Turn by hand</span>
        <span className="turn-knob"><i /></span>
        <input type="range" min="0" max={STEPS} value={goal.to} aria-label="Turn BetterKey by hand" aria-valuetext={`${Math.round(goal.to * 7.5)} degrees, ${goal.to === STEPS ? 'unlocked' : goal.to === 0 ? 'locked' : 'part way'}`}
          onChange={(e) => setGoal({ to: +e.target.value, by: 'hand' })} onPointerUp={settle} onPointerCancel={settle} />
      </label>
      <span className="sr-only" role="status">{state}</span>
    </div>
  )
  const note = <small>Simulation. V11 design, rendered from our CAD.</small>

  if (still) return (
    <section className="pieces is-still" id="pieces" ref={section}>
      <div className="pieces-pin" ref={pin}>
        <Head n={0} /><img className="still-frame" src={src('scene', 0)} width={W} height={H} alt="The old thumb turn on a piece of door, with the BetterKey plate and box lined up in front of it" />
        <div id="try"><Head n={1} /></div>{demo}
        <Head n={2} /><div className="still-frame"><img src={src('scene', 93)} width={W} height={H} alt="The door seen edge-on, with a key turned in the outside keyhole and BetterKey on the inside" /><Sides /></div>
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
