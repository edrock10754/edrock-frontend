/** Kid-friendly SVG illustrations for EdRock */

export function LoginHeroIllustration({ className = "" }) {
  return (
    <svg
      className={`edu-hero-illustration ${className}`}
      viewBox="0 0 480 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="240" cy="320" rx="180" ry="24" fill="#E8F0FE" />
      <rect x="88" y="140" width="120" height="96" rx="12" fill="#FFF" stroke="#1A73E8" strokeWidth="3" />
      <path d="M148 140 L148 116 L208 140" fill="#E8F0FE" stroke="#1A73E8" strokeWidth="3" strokeLinejoin="round" />
      <line x1="108" y1="168" x2="188" y2="168" stroke="#DADCE0" strokeWidth="4" strokeLinecap="round" />
      <line x1="108" y1="188" x2="168" y2="188" stroke="#DADCE0" strokeWidth="4" strokeLinecap="round" />
      <line x1="108" y1="208" x2="178" y2="208" stroke="#34A853" strokeWidth="4" strokeLinecap="round" />
      <circle cx="340" cy="100" r="44" fill="#FEF7E0" stroke="#FBBC04" strokeWidth="3" />
      <path
        d="M320 100 L340 80 L360 100 L340 120 Z"
        fill="#FBBC04"
        opacity="0.9"
      />
      <path
        d="M380 200 C400 160 440 160 440 200 C440 240 400 260 380 240 C360 260 320 240 320 200 C320 160 360 160 380 200"
        fill="#E6F4EA"
        stroke="#34A853"
        strokeWidth="3"
      />
      <circle cx="380" cy="195" r="8" fill="#34A853" />
      <path d="M368 215 Q380 228 392 215" stroke="#34A853" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g transform="translate(260 180)">
        <path
          d="M0 60 L30 0 L60 60 Z"
          fill="#E8710A"
          stroke="#E8710A"
          strokeWidth="2"
        />
        <rect x="22" y="60" width="16" height="28" rx="4" fill="#E8710A" />
        <circle cx="30" cy="20" r="14" fill="#FEF7E0" stroke="#FBBC04" strokeWidth="2" />
      </g>
      <circle cx="72" cy="72" r="10" fill="#9334E6" opacity="0.35" />
      <circle cx="400" cy="48" r="8" fill="#1A73E8" opacity="0.3" />
      <circle cx="420" cy="280" r="12" fill="#34A853" opacity="0.25" />
    </svg>
  );
}

export function FloatingBlobs({ className = "" }) {
  return (
    <div className={`edu-blobs ${className}`} aria-hidden="true">
      <span className="edu-blob edu-blob--blue" />
      <span className="edu-blob edu-blob--green" />
      <span className="edu-blob edu-blob--yellow" />
      <span className="edu-blob edu-blob--coral" />
    </div>
  );
}

export function KpiIcon({ type }) {
  const icons = {
    lessons: (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="6" y="8" width="28" height="24" rx="4" fill="#E8F0FE" stroke="#1A73E8" strokeWidth="2" />
        <path d="M14 8 V4 H26 V8" stroke="#1A73E8" strokeWidth="2" />
      </svg>
    ),
    badges: (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="18" r="12" fill="#FEF7E0" stroke="#FBBC04" strokeWidth="2" />
        <path d="M12 30 L20 26 L28 30 V32 H12 Z" fill="#FBBC04" />
      </svg>
    ),
    rank: (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M8 32 H32 L28 14 L20 20 L12 14 Z" fill="#E6F4EA" stroke="#34A853" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
    streak: (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M20 6 L24 18 H36 L26 26 L30 38 L20 30 L10 38 L14 26 L4 18 H16 Z" fill="#FCE8E6" stroke="#EA4335" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
    default: (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="14" fill="#F3E8FD" stroke="#9334E6" strokeWidth="2" />
      </svg>
    ),
  };
  return <span className="kpi-icon">{icons[type] || icons.default}</span>;
}

export function FeatureTileIcon({ variant }) {
  const map = {
    pathways: "📚",
    safety: "🛡️",
    ux: "✨",
    learn: "🎯",
    grow: "🌱",
    fun: "🎨",
  };
  return <span className="feature-tile-icon" aria-hidden="true">{map[variant] || "⭐"}</span>;
}
