/** Colorful EdRock crest for kids & families */
export default function SchoolMonogram({ label = "EdRock Academy" }) {
  return (
    <div className="monogram-wrap" aria-hidden="true">
      <span className="monogram" title={label}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M6 8h16v14H6V8z"
            stroke="white"
            strokeWidth="1.5"
            fill="rgba(255,255,255,0.15)"
            rx="1"
          />
          <path d="M10 8V5h8v3" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="20" cy="6" r="3" fill="#FBBC04" stroke="white" strokeWidth="1" />
        </svg>
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
