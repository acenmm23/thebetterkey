export function KeyArt() {
  return (
    <svg viewBox="0 0 160 380" aria-hidden="true">
      <defs>
        <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c47a4c" /><stop offset="1" stopColor="#96512c" /></linearGradient>
        <linearGradient id="steel" x1="0" x2="1"><stop stopColor="#f0f1ef" /><stop offset=".48" stopColor="#c3c7c4" /><stop offset=".5" stopColor="#a4aaa7" /><stop offset="1" stopColor="#d8dbd8" /></linearGradient>
      </defs>
      <path d="M61 180h38v18l-3 6v14l7 9-7 10v14l8 10-8 11v16l6 9-6 10v24L80 362 61 344Z" fill="url(#steel)" />
      <path d="M76 196h5v142l-5 5Z" fill="#8d9491" />
      <path d="M80 6c42 0 70 27 70 66v62c0 34-22 56-54 56H64c-32 0-54-22-54-56V72C10 33 38 6 80 6Z" fill="url(#leather)" />
      <path d="M80 15c37 0 61 23 61 57v62c0 29-18 47-45 47H64c-27 0-45-18-45-47V72c0-34 24-57 61-57Z" fill="none" stroke="#efc9a4" strokeWidth="2.4" strokeDasharray="7 5" />
      <circle cx="80" cy="50" r="19" fill="url(#steel)" /><circle cx="80" cy="50" r="12" fill="#1b1e20" />
      <g className="key-button">
        <circle cx="80" cy="122" r="33" fill="#7d4122" />
        <circle className="key-cap" cx="80" cy="119" r="30" fill="#b76c40" />
        <path className="key-cap" d="M54 109a29 29 0 0 1 52 0" fill="none" stroke="#e2a479" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// Seen from inside: the unit sits over the thumb-turn, and the bolt crosses the gap into the frame.
export function DoorArt() {
  return (
    <svg className="door-art" viewBox="0 0 760 760" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="unit" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#dfe3df" /></linearGradient>
        <linearGradient id="nickel" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f3f3f0" /><stop offset=".5" stopColor="#b9bdb9" /><stop offset="1" stopColor="#868c88" /></linearGradient>
        <linearGradient id="jamb" x1="0" x2="1"><stop stopColor="#dcdad5" /><stop offset="1" stopColor="#f3f1ec" /></linearGradient>
        <clipPath id="gap"><rect x="596" y="0" width="52" height="760" /></clipPath>
      </defs>
      <rect x="596" y="-1500" width="52" height="4000" fill="#0c0e0f" />
      <rect className="daylight" x="596" y="-1500" width="52" height="4000" fill="#ffd98c" />
      <rect x="588" y="-1500" width="8" height="4000" fill="#3d4346" />
      <g clipPath="url(#gap)"><g className="bolt"><rect x="560" y="256" width="92" height="50" rx="3" fill="url(#nickel)" /></g></g>
      <rect x="648" y="-1500" width="3000" height="4000" fill="url(#jamb)" />
      <rect x="648" y="-1500" width="9" height="4000" fill="#b5b3ae" />
      <rect x="712" y="-1500" width="5" height="4000" fill="#cbc9c3" />

      <path d="M296 190 340 410q4 34 40 44h176q14-3 18-14V210Z" fill="#0d0f10" opacity=".55" />
      <rect x="290" y="146" width="272" height="272" rx="62" fill="#b9c1ba" />
      <rect x="290" y="140" width="266" height="268" rx="60" fill="url(#unit)" />
      <path d="M306 200q0-46 46-46h142q46 0 46 46" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <g fill="#aab2ab" fontFamily="'Hanken Grotesk',sans-serif" fontWeight="600" fontSize="27"><text x="414" y="376">better</text><text transform="translate(511 377) rotate(-90)">key</text></g>

      <path d="M262 632h210l70 14v24H280q-20 0-18-38Z" fill="#0d0f10" opacity=".5" />
      <circle cx="500" cy="612" r="50" fill="#848b86" /><circle cx="498" cy="608" r="48" fill="url(#nickel)" />
      <rect x="250" y="590" width="266" height="36" rx="18" fill="url(#nickel)" />
    </svg>
  )
}

export function BatteryArt() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      <defs><linearGradient id="cell" x1="0" x2="1"><stop stopColor="#33383b" /><stop offset=".3" stopColor="#7b8285" /><stop offset="1" stopColor="#1b1e20" /></linearGradient></defs>
      {[92, 214].map((x) => (
        <g key={x} transform={`translate(${x} 48)`}>
          <ellipse cx="60" cy="208" rx="62" ry="13" fill="#c9c8c4" />
          <rect x="31" y="0" width="32" height="18" rx="5" fill="#a5aca7" />
          <rect y="14" width="94" height="194" rx="13" fill="url(#cell)" /><rect y="42" width="94" height="8" fill="#e9eee9" />
          <text x="47" y="128" textAnchor="middle" fill="#fff" fontFamily="'Hanken Grotesk',sans-serif" fontWeight="700" fontSize="19">CR123A</text>
        </g>
      ))}
    </svg>
  )
}
