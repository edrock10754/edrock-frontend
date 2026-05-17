/** Simple crest-style mark — replace initials with your institution’s logo asset when ready. */
export default function SchoolMonogram({ label = "EdRock Academy" }) {
  return (
    <div className="monogram-wrap" aria-hidden="true">
      <span className="monogram">EA</span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
