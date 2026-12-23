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
