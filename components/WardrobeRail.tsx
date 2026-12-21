import styles from "./WardrobeRail.module.css";

const hanger = (x: number) => (
  <>
    <path d={`M${x + 20} 52 q0 -10 10 -10`} stroke="#ddd" strokeWidth="3" fill="none" />
    <path d={`M${x} 72 L${x + 30} 58 L${x + 60} 72`} stroke="#ddd" strokeWidth="3" fill="none" />
  </>
);

/** Animated clothes rail next to a phone that "scans" it. Pure SVG + CSS, no JS. */
export default function WardrobeRail() {
  return (
    <svg className={styles.svg} viewBox="0 0 520 470" role="img" aria-label="A clothes rail of five garments next to a phone that scans them and ticks an outfit built from them">
      <defs>
        <linearGradient id="wood" x1="0" x2="1"><stop offset="0" stopColor="#c98a3e" /><stop offset="1" stopColor="#f2b632" /></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b1d34" /><stop offset="1" stopColor="#3d2649" /></linearGradient>
      </defs>
      <ellipse cx="190" cy="440" rx="190" ry="14" fill="#000" opacity=".35" />
      <rect x="18" y="40" width="10" height="400" rx="4" fill="#5a4560" />
      <rect x="342" y="40" width="10" height="400" rx="4" fill="#5a4560" />
      <rect x="10" y="40" width="350" height="12" rx="6" fill="url(#wood)" />
      <g className={styles.hg}>{hanger(42)}<path d="M44 72 h56 l8 44 -12 4 v180 h-48 v-180 l-12 -4z" fill="#f2b632" /><path d="M72 72 v226" stroke="#c98a3e" strokeWidth="2" /></g>
      <g className={styles.hg}>{hanger(108)}<path d="M110 72 h56 l14 30 -14 8 v88 h-56 v-88 l-14 -8z" fill="#f6eef3" /><path d="M128 72 q10 12 20 0" fill="#e6266b" /></g>
      <g className={styles.hg}>{hanger(174)}<path d="M176 72 h56 l10 60 -10 2 v118 h-56 v-118 l-10 -2z" fill="#2a6fdb" /><path d="M204 72 v180" stroke="#174a9c" strokeWidth="2" /></g>
      <g className={styles.hg}>{hanger(240)}<path d="M246 72 h48 l-4 60 l34 190 h-108 l34 -190z" fill="#e6266b" /><path d="M234 300 q36 -14 74 0" stroke="#f2b632" strokeWidth="5" fill="none" /></g>
      <g className={styles.hg}>{hanger(296)}<path d="M306 72 h34 v150 h-34z" fill="#3c8f6e" /><path d="M306 222 h34 v40 h-34z" fill="#2c6b52" /></g>
      <rect x="376" y="96" width="132" height="268" rx="22" fill="#0b070d" />
      <rect x="384" y="108" width="116" height="244" rx="16" fill="url(#glass)" />
      <rect className={styles.scan} x="384" y="108" width="116" height="3" fill="#f2b632" opacity=".8" />
      <rect x="396" y="124" width="40" height="44" rx="6" fill="#f6eef3" />
      <rect x="448" y="124" width="40" height="44" rx="6" fill="#2a6fdb" />
      <rect x="396" y="178" width="40" height="44" rx="6" fill="#f2b632" />
      <rect x="448" y="178" width="40" height="44" rx="6" fill="#e6266b" />
      <rect x="396" y="236" width="92" height="64" rx="10" fill="#1a1020" stroke="#e6266b" strokeWidth="2" />
      <path d="M420 250 h20 l4 12 -4 2 v26 h-20 v-26 l-4 -2z" fill="#f6eef3" />
      <path d="M446 250 h20 l3 14 -3 1 v25 h-20 v-25 l-3 -1z" fill="#2a6fdb" />
      <g className={styles.tick}><circle cx="488" cy="238" r="13" fill="#3fbf7f" /><path d="M481 238 l5 5 9 -10" stroke="#fff" strokeWidth="3" fill="none" /></g>
      <text x="442" y="326" fill="#f6eef3" fontSize="11" fontWeight="800" textAnchor="middle">Already yours</text>
    </svg>
  );
}
