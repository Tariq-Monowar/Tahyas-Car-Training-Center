import styles from "./Road.module.css";

/**
 * Top view of a two-lane road in Bangladesh: keep left, overtake on the right.
 * Animated: the oncoming car clears the right lane first, then the blue car pulls out,
 * passes the slow car and moves back to the left. With reduced motion it is a still picture.
 */
export function LaneDiagram({ you, overtake, oncoming }: { you: string; overtake: string; oncoming: string }) {
  const car = (x: number, y: number, color: string, flip = false) => (
    <g transform={`translate(${x} ${y}) ${flip ? "rotate(180)" : ""}`}>
      <rect x="-16" y="-28" width="32" height="56" rx="9" fill={color} />
      <rect x="-12" y="-18" width="24" height="12" rx="3" fill="#cfe3f2" />
      <rect x="-12" y="10" width="24" height="8" rx="3" fill="#cfe3f2" opacity=".7" />
    </g>
  );
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox="0 0 320 360" width="100%" style={{ maxWidth: 360, display: "block", margin: "0 auto" }} role="img" aria-label={`${you}. ${overtake}. ${oncoming}.`}>
        <defs>
          <clipPath id="lane-clip"><rect x="0" y="0" width="320" height="360" rx="20" /></clipPath>
        </defs>
        <g clipPath="url(#lane-clip)">
          <rect x="0" y="0" width="320" height="360" fill="#7cc26b" />
          <rect x="60" y="0" width="200" height="360" fill="#5f6572" />
          <path d="M66 0v360M254 0v360" stroke="#fff" strokeWidth="4" />
          <path d="M160 0v360" stroke="#ffd43b" strokeWidth="5" strokeDasharray="22 16" />
          {/* overtaking path */}
          <path d="M110 250 L110 230 C110 200 210 200 210 170 L210 70 C210 42 110 42 110 26" stroke="#f5b301" strokeWidth="4" fill="none" strokeDasharray="9 7" strokeLinecap="round" opacity=".75" />
          <path d="M100 32 110 14l10 18Z" fill="#f5b301" opacity=".75" />
          <g className={styles.laneSlow}>{car(110, 150, "#94a3b8")}</g>
          <g className={styles.laneYou}>{car(110, 280, "#2563eb")}</g>
          <g className={styles.laneOncoming}>{car(210, 300, "#e5484d", true)}</g>
          <path d="M232 250v40" stroke="#fff" strokeWidth="4" />
          <path d="M226 284 232 298l6-14Z" fill="#fff" />
          <path d="M88 330v-40" stroke="#fff" strokeWidth="4" />
          <path d="M82 296 88 282l6 14Z" fill="#fff" />
        </g>
      </svg>
      <figcaption style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem 1.25rem", marginTop: "0.75rem", fontSize: "0.92rem" }}>
        <span><b style={{ color: "#2563eb" }}>■</b> {you}</span>
        <span><b style={{ color: "#f5b301" }}>┅</b> {overtake}</span>
        <span><b style={{ color: "#e5484d" }}>■</b> {oncoming}</span>
      </figcaption>
    </figure>
  );
}
