import { useEffect, useRef, useState } from 'react'

const FORM_PAGE = 'https://forms.gle/jDQy3swL2g5gwGGq8'
const FORM_POST = 'https://docs.google.com/forms/d/e/1FAIpQLSduEcyyd9__rTOFkVrx2QS2Lhqldprm_To_a2xng8mtGfe8mg/formResponse'

export default function Waitlist() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle, sending, sent, failed
  const done = useRef(null)

  useEffect(() => { if (state === 'sent') done.current.focus({ preventScroll: true }) }, [state])

  async function submit(e) {
    e.preventDefault()
    setState('sending')
    const body = new URLSearchParams({ emailAddress: email.trim(), 'entry.1579973930': 'Yes sign me up!', fvv: '1', pageHistory: '0' })
    try {
      // Google Forms doesn't let other sites read the reply, so this only fails when the request can't be sent.
      await fetch(FORM_POST, { method: 'POST', mode: 'no-cors', body, signal: AbortSignal.timeout(12000) })
      setState('sent')
    } catch {
      setState('failed')
    }
  }

  return (
    <section className="waitlist" id="waitlist">
      <h2>Be the first through the door.</h2>
      <p>We’re still building it. Leave your email and we’ll tell you when you can buy one, what it costs and which doors it fits.</p>
      {state === 'sent'
        ? (
          <div className="waitlist-done" ref={done} tabIndex={-1}>
            <h3>Thanks. Your sign-up is sent.</h3>
            <p>We’ll write to {email.trim()}. Wrong address? <button type="button" onClick={() => setState('idle')}>Change it</button></p>
          </div>
        )
        : (
          <form onSubmit={submit}>
            <label className="sr-only" htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" enterKeyHint="send" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
            <button type="submit" className="pill pill-light" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Join the waitlist'}</button>
          </form>
        )}
      <p className="note" role="status">
        {state === 'failed' && 'That didn’t go through. Check your connection and try again, or '}
        {state === 'failed' ? <a href={FORM_PAGE} target="_blank" rel="noreferrer">use the sign-up form</a> : state !== 'sent' && 'Just your email. No payment, no commitment.'}
      </p>
    </section>
  )
}
