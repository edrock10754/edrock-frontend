export default function ProgressRing({ value = 0, size = 48, stroke = 5 }) {
  const pct = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const center = size / 2;

  return (
    <svg
      className="progress-ring"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`${pct}% complete`}
    >
      <circle className="progress-ring-track" cx={center} cy={center} r={radius} strokeWidth={stroke} fill="none" />
      <circle
        className="progress-ring-bar"
        cx={center}
        cy={center}
        r={radius}
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${center} ${center})`}
      />
      <text className="progress-ring-text" x="50%" y="50%" dominantBaseline="central" textAnchor="middle">
        {pct}%
      </text>
    </svg>
  );
}
