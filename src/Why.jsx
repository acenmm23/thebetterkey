import { ArrowDown, Lock } from 'lucide-react'
import { useRef, useState } from 'react'

// The car key does nothing here on purpose. Further down the page the same press, on a BetterKey, opens the door.
const REPLIES = ['Go on, click it.', 'Nothing.', 'Still nothing.', 'Yep. Me too.']
const BUTTONS = ['Unlock', 'Lock', 'Trunk']

function CarKey() {
  const [clicks, setClicks] = useState(0)
  const [pressed, setPressed] = useState(0)
  const downAt = useRef(0)
  const down = (n) => { downAt.current = performance.now(); setPressed(n) }
  // Even a very quick tap shows the button going all the way in.
  const up = () => setTimeout(() => setPressed(0), Math.max(0, 130 - (performance.now() - downAt.current)))
  const click = (n, e) => {
    if (!e.detail) { down(n); up() } // from the keyboard there is no pointer to hold it down
    setClicks((c) => c + 1)
  }
  return (
    <div className="carkey-wrap">
      <div className={`carkey ${clicks ? '' : 'is-untried'}`}>
        {[0, 1, 2, 3].map((i) => <img key={i} src={`./render/carkey-${i}.webp?v=1`} width="760" height="1520" alt={i ? '' : 'An ordinary black car key with unlock, lock and trunk buttons'} className={i === 0 || i === pressed ? 'is-on' : ''} />)}
        {BUTTONS.map((name, i) => (
          <button key={name} type="button" className={`carkey-${name.toLowerCase()}`} onPointerDown={(e) => { if (!e.button) down(i + 1) }} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onClick={(e) => click(i + 1, e)}><span className="sr-only">{name}</span></button>
        ))}
      </div>
      <p className="carkey-reply" role="status"><Lock size={17} aria-hidden="true" />{REPLIES[Math.min(clicks, REPLIES.length - 1)]}</p>
    </div>
  )
}

export default function Why() {
  return (
    <>
      <section className="why" id="why">
        <div className="why-story">
          <h2>I kept clicking my car key at my front door.</h2>
          <p className="lede">My first car unlocked with one click. A few months in, I caught myself clicking the same key at my house. Nothing happened. But it should have.</p>
          <p className="why-by">Ahson, building BetterKey</p>
        </div>
        <CarKey />
      </section>
      <section className="login">
        <div className="login-head">
          <h2>Your front door doesn’t need a login.</h2>
          <p>The usual fix is a smart lock, and it comes with homework: an app, an account, your Wi-Fi password, sometimes a monthly fee. All that, just to get into your own house.</p>
        </div>
        <ul>{['App', 'Account', 'Wi-Fi', 'Cloud', 'Subscription'].map((x) => <li key={x}><span className="sr-only">No </span><s>{x}</s></li>)}</ul>
      </section>
      <section className="better">
        <h2><span>I didn’t want a smart lock.</span> <span>I just wanted a better key.</span></h2>
        <div>
          <p>So I’m building one. It’s the key you already carry, with a button that talks straight to the lock on your door. Nothing to sign in to. Nothing to pay every month.</p>
          <a className="pill pill-light" href="#pieces">See how it works <ArrowDown size={18} aria-hidden="true" /></a>
        </div>
      </section>
    </>
  )
}
