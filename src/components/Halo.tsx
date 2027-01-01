import { memo } from "react";
// Batch the dots by opacity so the halo needs only a few SVG paths.
const dust = Array.from({ length: 8 }, (_, level) => {
  let d = "";
  for (let i = level; i < 230; i += 8) {
    const x = 350 + Math.cos(i * 4.17) * (171 + ((i * 1237) % 215));
    const y = 315 + Math.sin(i * 4.17) * (181 + ((i * 137) % 163));
    const radius = i % 13 === 0 ? 1.65 : i % 3 === 0 ? 1 : 0.6;
    const arc = "a" + radius + " " + radius + " 0 1 0 ";
    d += `M${(x - radius).toFixed(2)} ${y.toFixed(2)}${arc}${2 * radius} 0${arc}${-2 * radius} 0Z`;
  }
  return d;
});
// Parallel curves form a folded sheet of light. The front band sits above the
// portrait while the upper arc passes behind the shoulders.
function path(t: number) {
  return (
    "M " +
    (52 + 80 * t) +
    " " +
    (504 - 60 * t) +
    " C " +
    (-34 + 149 * t) +
    " " +
    (275 - 150 * t) +
    " " +
    (251 - 45 * t) +
    " " +
    (85 - 36 * t) +
    " " +
    (461 - 42 * t) +
    " " +
    (70 + 54 * t) +
    " C " +
    (670 - 41 * t) +
    " " +
    (55 + 138 * t) +
    " " +
    (647 + 110 * t) +
    " " +
    (318 + 12 * t) +
    " " +
    (566 - 43 * t) +
    " " +
    (460 + 49 * t) +
    " S " +
    (131 - 94 * t) +
    " " +
    (714 - 72 * t) +
    " " +
    (52 + 80 * t) +
    " " +
    (504 - 60 * t) +
    "Z"
  );
}
function sweep(t: number) {
  return (
    "M -105 " +
    (386 + 164 * t) +
    " C " +
    (138 - 20 * t) +
    " " +
    (615 - 218 * t) +
    " " +
    (302 + 163 * t) +
    " " +
    (737 - 20 * t) +
    " 588 " +
    (464 + 64 * t) +
    " S 692 " +
    (215 + 138 * t) +
    " 826 " +
    (210 - 160 * t)
  );
}
export const Halo = memo(function Halo() {
  return (
    <div className="halo" aria-hidden="true">
      <img src="/halo.svg" alt="" width="812" height="792" />
      <svg viewBox="0 0 700 680" fill="none">
        <g className="dust">
          {dust.map((d, i) => (
            <path
              key={i}
              d={d}
              opacity={0.19 + i * 0.075}
              fill={i % 2 ? "#afa1ff" : "#fff"}
            />
          ))}
        </g>
        <path
          className="spark"
          d={path(-0.35)}
          stroke="#d8daff"
          strokeLinecap="round"
          strokeDasharray="1 457"
          strokeWidth="5"
        />
        <path
          className="spark reverse"
          d={path(0.055)}
          stroke="#e6edff"
          strokeDasharray="16 468"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
});
export const Stream = memo(function Stream({ id }: { id: string }) {
  return (
    <div className="stream" aria-hidden="true">
      <img src="/stream.svg" alt="" width="1000" height="700" />
      <svg viewBox="0 0 700 680" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop stopColor="#9c64ff" stopOpacity="0" />
            <stop offset=".14" stopColor="#8766ff" stopOpacity=".24" />
            <stop offset=".29" stopColor="#ab7aff" />
            <stop offset=".46" stopColor="#754eff" />
            <stop offset=".7" stopColor="#6b82ff" />
            <stop offset=".8" stopColor="#92e2ff" />
            <stop offset="1" stopOpacity="0" stopColor="#5d51ff" />
          </linearGradient>
        </defs>
        <g stroke={"url(#" + id + ")"}>
          <path
            className="spark"
            d={sweep(0.045)}
            strokeWidth="3"
            strokeDasharray="1 111"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
});
