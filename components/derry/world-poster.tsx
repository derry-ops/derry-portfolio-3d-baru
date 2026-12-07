export function WorldPoster({ small = false }: { small?: boolean }) {
  return (
    <div className={`world-poster ${small ? 'poster-small' : ''}`} aria-hidden="true">
      <div className="world-poster-bg" />
      <div className="world-poster-vignette" />
      <div className="poster-mask">
        <svg viewBox="0 0 640 760" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#edf2f1" />
              <stop offset="0.18" stopColor="#c1c9cd" />
              <stop offset="0.48" stopColor="#707981" />
              <stop offset="0.8" stopColor="#2a3138" />
              <stop offset="1" stopColor="#151a1f" />
            </linearGradient>
            <linearGradient id="shadow" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0" stopColor="#0f1418" stopOpacity="0" />
              <stop offset="1" stopColor="#0f1418" stopOpacity="0.92" />
            </linearGradient>
            <radialGradient id="glow" cx="0.5" cy="0.48" r="0.45">
              <stop offset="0" stopColor="#9cf5c5" stopOpacity="0.75" />
              <stop offset="0.55" stopColor="#49a172" stopOpacity="0.2" />
              <stop offset="1" stopColor="#49a172" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="320" cy="350" rx="245" ry="255" fill="url(#glow)" />
          <path d="M320 86c76 0 149 31 197 86l-26 17c-19-17-43-30-70-38l-12 61c14 12 25 30 31 53 6 23 7 50 5 79l-18 179c-4 38-26 70-59 88l-48 26-48-26c-33-18-55-50-59-88l-18-179c-2-29-1-56 5-79 6-23 17-41 31-53l-12-61c-27 8-51 21-70 38l-26-17c48-55 121-86 197-86Z" fill="url(#steel)" stroke="#e4f2ea" strokeOpacity="0.35" strokeWidth="8"/>
          <path d="M238 231c15-19 40-31 82-31s67 12 82 31l-16 125c-3 24-17 45-39 58l-27 16-27-16c-22-13-36-34-39-58l-16-125Z" fill="#0b0f13" fillOpacity="0.78"/>
          <path d="M250 252c9-9 24-13 70-13s61 4 70 13l-12 95c-2 17-13 32-28 41l-30 18-30-18c-15-9-26-24-28-41l-12-95Z" fill="#0e1318" stroke="#8bdab5" strokeOpacity="0.35" strokeWidth="5"/>
          <path d="M230 173h180" stroke="#d8e2e6" strokeOpacity="0.28" strokeWidth="10" strokeLinecap="round"/>
          <path d="M247 509 218 606l71-36 31 67 31-67 71 36-29-97" fill="url(#steel)" stroke="#dce8e1" strokeOpacity="0.28" strokeWidth="6" strokeLinejoin="round"/>
          <path d="M210 289c17 14 40 22 64 22m92-22c-17 14-40 22-64 22" stroke="#8fd5b5" strokeOpacity="0.3" strokeWidth="4" strokeLinecap="round"/>
          <ellipse cx="320" cy="552" rx="134" ry="88" fill="url(#shadow)" />
        </svg>
      </div>
      <div className="world-poster-haze" />
    </div>
  );
}
