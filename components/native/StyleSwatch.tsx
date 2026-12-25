// Circular swatches for the style tiles, drawn in code. Each one is the same
// head-and-shoulders shape treated the way its preset treats a portrait, so a
// visitor can read what the preset does before touching the booth.

const TONE_BG = "#f2fbd0";
const TONE_SKIN = "#c9d6a3";
const TONE_DEEP = "#4a4f38";

export type SwatchName = "anime" | "pixel" | "neon" | "watercolor" | "pride" | "gaming";

const PRIDE = ["#e40303", "#ff8c00", "#ffed00", "#008026", "#004dff", "#750787"];
const INK = "#14170b";
const LIME = "#ddf247";

/** The plain silhouette every swatch starts from. */
function Silhouette({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <circle cx="38" cy="31" r="13.5" />
      <path d="M13 68 C17 51 28 45.5 38 45.5 C48 45.5 59 51 63 68 Z" />
    </g>
  );
}

function Swatch({ name }: { name: SwatchName }) {
  if (name === "pixel") {
    // The silhouette as chunky blocks on a 9.5px grid.
    const blocks: Array<[number, number, number]> = [
      [28.5, 19, 1], [38, 19, 1], [28.5, 28.5, 3], [47.5, 28.5, 1],
      [28.5, 38, 3], [47.5, 38, 1], [28.5, 47.5, 1], [38, 47.5, 3],
      [19, 57, 1], [28.5, 57, 4], [47.5, 57, 2],
    ];
    return (
      <>
        <rect width="76" height="76" fill={TONE_BG} />
        {blocks.map(([x, y, span], index) => (
          <rect key={index} x={x} y={y} width={span * 9.5} height={span * 9.5} fill={TONE_DEEP} />
        ))}
      </>
    );
  }
  if (name === "neon") {
    return (
      <>
        <circle cx="38" cy="38" r="36" fill={INK} />
        <g opacity="0.55">
          <Silhouette fill={LIME} />
        </g>
        <circle cx="38" cy="38" r="32" fill="none" stroke={LIME} strokeWidth="3" />
        <circle cx="38" cy="38" r="36" fill="none" stroke={LIME} strokeWidth="1.6" opacity="0.7" />
      </>
    );
  }
  if (name === "watercolor") {
    return (
      <>
        <circle cx="38" cy="38" r="36" fill={TONE_BG} />
        <circle cx="26" cy="30" r="16" fill="#c9e07a" opacity="0.8" />
        <circle cx="50" cy="46" r="15" fill="#e5f0b1" opacity="0.85" />
        <circle cx="42" cy="24" r="9" fill="#a8c25d" opacity="0.6" />
        <g opacity="0.75">
          <Silhouette fill={TONE_DEEP} />
        </g>
      </>
    );
  }
  if (name === "pride") {
    return (
      <>
        <circle cx="38" cy="38" r="36" fill="none" />
        <Silhouette fill={TONE_DEEP} />
        {[0, 1, 2, 3, 4, 5].map((stripe) => (
          <path
            key={stripe}
            d={describeRingStripe(38, 38, 34, 4.5, stripe)}
            fill="none"
            stroke={PRIDE[stripe]}
            strokeWidth="4.5"
          />
        ))}
      </>
    );
  }
  if (name === "gaming") {
    return (
      <>
        <circle cx="38" cy="38" r="36" fill={INK} />
        <g opacity="0.85">
          <Silhouette fill="#5a5f47" />
        </g>
        {[0, 1, 2, 3, 4, 5, 6].map((line) => (
          <rect key={line} x="4" y={12 + line * 8} width="68" height="2.4" fill={INK} opacity="0.5" />
        ))}
        <circle cx="38" cy="38" r="36" fill="none" stroke={INK} strokeWidth="4" />
      </>
    );
  }
  // anime: clean shapes with one soft shade step
  return (
    <>
      <circle cx="38" cy="38" r="36" fill={TONE_BG} />
      <Silhouette fill={TONE_DEEP} />
      <path d="M31 27 a9 9 0 0 1 14 0 a11 11 0 0 0 -14 0 Z" fill={TONE_SKIN} />
    </>
  );
}

/** One sixth of a ring, as an arc path. */
function describeRingStripe(cx: number, cy: number, r: number, half: number, stripe: number): string {
  const a0 = (stripe / 6) * Math.PI * 2 - Math.PI / 2;
  const a1 = ((stripe + 1) / 6) * Math.PI * 2 - Math.PI / 2;
  const x0 = cx + Math.cos(a0) * (r - half);
  const y0 = cy + Math.sin(a0) * (r - half);
  const x1 = cx + Math.cos(a1) * (r - half);
  const y1 = cy + Math.sin(a1) * (r - half);
  const x2 = cx + Math.cos(a1) * (r + half);
  const y2 = cy + Math.sin(a1) * (r + half);
  const x3 = cx + Math.cos(a0) * (r + half);
  const y3 = cy + Math.sin(a0) * (r + half);
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r - half} ${r - half} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${r + half} ${r + half} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
}

export default function StyleSwatch({ name }: { name: SwatchName }) {
  return (
    <svg className="style-swatch" viewBox="0 0 76 76" aria-hidden="true" focusable="false">
      <Swatch name={name} />
    </svg>
  );
}
