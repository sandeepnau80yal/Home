export function BossSpriteSvg({ className = 'w-32 h-32 sm:w-36 sm:h-36' }) {
  return (
    <svg viewBox="0 0 110 100" className={className} aria-hidden="true">
      <path d="M22 44 L2 20 L14 52 L4 66 L26 56 Z" fill="#180a26" stroke="#9D4EDD" strokeWidth="1.5" />
      <path d="M88 44 L108 20 L96 52 L106 66 L84 56 Z" fill="#180a26" stroke="#9D4EDD" strokeWidth="1.5" />
      <path d="M28 36 L82 36 L90 88 L72 80 L55 92 L38 80 L20 88 Z" fill="#0d0614" stroke="#9D4EDD" strokeWidth="2" />
      <rect x="33" y="18" width="44" height="32" rx="6" fill="#1f0d33" stroke="#9D4EDD" strokeWidth="1.5" />
      <path d="M35 20 L22 2 L44 17 Z" fill="#f0f0f0" />
      <path d="M75 20 L88 2 L66 17 Z" fill="#f0f0f0" />
      <rect x="42" y="29" width="8" height="5" rx="1" fill="#f0f0f0" />
      <rect x="60" y="29" width="8" height="5" rx="1" fill="#f0f0f0" />
      <rect x="42" y="40" width="26" height="3" rx="1" fill="#9D4EDD" />
      <line x1="82" y1="62" x2="104" y2="34" stroke="#9D4EDD" strokeWidth="2.5" />
      <path d="M98 28 L108 32 M104 34 L109 27 M102 40 L109 39" stroke="#f0f0f0" strokeWidth="2" />
    </svg>
  )
}

export function DevHeroSpriteSvg({ className = 'w-26 h-26 sm:w-32 sm:h-32' }) {
  return (
    <svg viewBox="0 0 90 95" className={className} aria-hidden="true">
      <rect x="26" y="64" width="12" height="22" rx="2" fill="#171717" />
      <rect x="48" y="64" width="12" height="22" rx="2" fill="#171717" />
      <rect x="24" y="80" width="16" height="6" rx="2" fill="#00A8FF" />
      <rect x="46" y="80" width="16" height="6" rx="2" fill="#00A8FF" />
      <rect x="22" y="34" width="42" height="34" rx="5" fill="#09090b" stroke="#00A8FF" strokeWidth="2" />
      <text x="43" y="55" textAnchor="middle" fill="#00A8FF" fontSize="13" fontWeight="bold" fontFamily="monospace">&gt;_</text>
      <rect x="26" y="10" width="34" height="26" rx="5" fill="#ffffff" />
      <rect x="24" y="6" width="38" height="7" rx="1.5" fill="#00A8FF" />
      <rect x="54" y="10" width="12" height="3.5" rx="1" fill="#00A8FF" />
      <rect x="49" y="20" width="5" height="6" rx="1" fill="#000000" />
    </svg>
  )
}
