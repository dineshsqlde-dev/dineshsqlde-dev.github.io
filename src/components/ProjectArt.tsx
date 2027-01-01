import { memo } from "react";
const art = {
  fer: ["#e8eaff", "#9b87ff", "#5048d9", "#231657", "#0f0e2d"],
  snap: ["#ffe7ec", "#ff9180", "#d04469", "#711f52", "#200f27"],
  tlo: ["#cffff7", "#4ae4c5", "#098981", "#034358", "#071d26"],
  sat: ["#e1faff", "#72d5ff", "#3465f2", "#1d3294", "#0b163b"],
};
type ArtId = keyof typeof art;
type Palette = { id: ArtId };
const url = (id: string) => "url(#" + id + ")";
function Surface({ id }: Palette) {
  const [shine, bright, primary, deeper, base] = art[id];
  return (
    <>
      <defs>
        <radialGradient id={id + "sky"} cx=".5" cy=".59" r=".69">
          <stop stopColor={primary} stopOpacity=".87" />
          <stop offset=".48" stopColor={deeper} stopOpacity=".7" />
          <stop offset="1" stopColor={base} />
        </radialGradient>
        <linearGradient id={id + "side"}>
          <stop stopColor={bright} />
          <stop offset=".07" stopColor={primary} />
          <stop offset=".44" stopColor={deeper} />
          <stop offset=".5" stopColor={primary} />
          <stop offset=".54" stopColor={bright} />
          <stop offset=".76" stopColor={primary} />
          <stop offset=".94" stopColor={deeper} />
          <stop offset="1" stopColor={bright} />
        </linearGradient>
        <linearGradient id={id + "top"} x2="1" y2=".7">
          <stop stopColor={bright} />
          <stop offset=".24" stopColor={primary} />
          <stop offset=".7" stopColor={deeper} />
          <stop offset="1" stopColor={primary} />
        </linearGradient>
        <linearGradient id={id + "pane"} x2=".8" y2="1">
          <stop stopColor={shine} stopOpacity=".85" />
          <stop offset=".27" stopColor={bright} stopOpacity=".4" />
          <stop offset=".5" stopColor={primary} stopOpacity=".3" />
          <stop offset=".8" stopColor={deeper} stopOpacity=".5" />
          <stop offset="1" stopColor={bright} />
        </linearGradient>
        <linearGradient id={id + "line"}>
          <stop stopColor={bright} />
          <stop offset=".18" stopColor={shine} />
          <stop offset=".36" stopColor={bright} />
          <stop offset=".56" stopColor="white" />
          <stop offset=".8" stopColor={bright} />
          <stop offset="1" stopColor={shine} />
        </linearGradient>
        <radialGradient id={id + "reflection"}>
          <stop stopColor={bright} stopOpacity=".8" />
          <stop offset="1" stopColor={primary} stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id + "grid"}
          width="106"
          height="54"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0L106 54M0 54L106 0"
            stroke={bright}
            opacity=".15"
            strokeWidth=".9"
          />
          <circle cx="53" cy="27" r="1.7" fill={bright} opacity=".52" />
        </pattern>
        <filter id={id + "blur"} x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width="740" height="360" fill={base} />
      <rect width="740" height="360" fill={url(id + "sky")} />
      <rect x="-50" y="-30" width="840" height="440" fill={url(id + "grid")} />
      <ellipse
        cx="370"
        cy="282"
        rx="247"
        ry="53"
        fill={url(id + "reflection")}
        opacity=".59"
      />
      <g fill="none" stroke={bright}>
        <path
          d="M-50 256L109 175 162 202 374 94 480 148 586 94 800 203 M-53 124L109 206 162 179 425 313 478 286 530 313 748 202"
          opacity=".56"
        />
        <path
          className="signal"
          d="M-50 256L109 175 162 202 374 94 480 148 586 94 800 203 M-53 124L109 206 162 179 425 313 478 286 530 313 748 202"
          strokeDasharray="4 155"
          strokeWidth="3.5"
          strokeLinecap="round"
          stroke={shine}
        />
      </g>
      {[
        [109, 175],
        [162, 202],
        [586, 94],
        [530, 313],
        [109, 206],
        [478, 286],
      ].map(([x, y]) => (
        <g key={x + "/" + y}>
          <circle
            cx={x}
            cy={y}
            r="9"
            fill={bright}
            filter={"url(#" + id + "blur)"}
          />
          <circle cx={x} cy={y} r="3.2" fill={shine} />
        </g>
      ))}
    </>
  );
}
function Slab({
  id,
  y,
  width = 1,
  glass = false,
}: {
  id: ArtId;
  y: number;
  width?: number;
  glass?: boolean;
}) {
  const face =
    "M-148 -8 L-17 -76 Q0 -84 17 -76 L148 -8 Q164 0 148 8 L17 76 Q0 84 -17 76 L-148 8 Q-164 0 -148 -8Z";
  return (
    <g transform={"translate(370 " + y + ") scale(" + width + ")"}>
      <path
        d={face}
        transform="translate(0 14)"
        fill={art[id][2]}
        stroke={art[id][1]}
        strokeWidth="6"
        filter={url(id + "blur")}
      />
      <path
        d="M-156 0V14 Q-156 19 -148 22L-17 90Q0 98 17 90L148 22Q156 18 156 14V0Z"
        fill={url(id + "side")}
        stroke={art[id][1]}
      />
      <path
        d={face}
        fill={url(id + (glass ? "pane" : "top"))}
        stroke={url(id + "line")}
        strokeWidth="2"
      />
      <path
        d={face}
        transform="scale(.9)"
        fill="none"
        stroke={art[id][0]}
        opacity=".45"
      />
    </g>
  );
}
function Lakehouse() {
  return (
    <g>
      <Slab id="fer" y={221} />
      <Slab id="fer" y={165} glass />
      <Slab id="fer" y={109} glass />
      <g
        transform="matrix(.9 .48 -.9 .48 370 109)"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
      >
        <ellipse cy="-25" rx="33" ry="13" fill="#e6e1ff" fillOpacity=".25" />
        <path d="M-33 -25V21A33 13 0 0 0 33 21V-25 M-33 -10A33 13 0 0 0 33 -10 M-33 5A33 13 0 0 0 33 5" />
      </g>
    </g>
  );
}
function Conversion() {
  return (
    <g>
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={
            i === 0
              ? "matrix(.94 -.25 0 1 196 108)"
              : "matrix(.94 .25 0 1 356 62)"
          }
        >
          <rect
            width="196"
            height="178"
            x="-7"
            y="6"
            rx="17"
            fill="url(#snapside)"
            stroke="#ff829b"
          />
          <rect
            width="196"
            height="178"
            rx="17"
            fill="url(#snaptop)"
            stroke="url(#snapline)"
            strokeWidth="2"
          />
          <rect
            width="184"
            height="165"
            x="6"
            y="6"
            rx="13"
            fill="#270e2f"
            opacity=".78"
            stroke="#ff8b8e"
          />
          <path d="M6 37H190" stroke="#ffadb4" opacity=".6" />
          {[22, 34, 46].map((x) => (
            <circle key={x} r="3" cx={x} cy="22" fill="#ffb09b" />
          ))}
          {i === 0 ? (
            <g strokeLinecap="round" strokeWidth="6">
              {[55, 89, 62, 47, 74, 88].map((w, j) => (
                <path
                  key={w}
                  d={"M" + (22 + (j % 3) * 9) + " " + (57 + j * 17) + "h" + w}
                  stroke={j % 3 === 0 ? "#fff3db" : "#ff8b9c"}
                />
              ))}
            </g>
          ) : (
            <g
              stroke="#ffd5ca"
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M67 82 42 104 67 126 M127 82 152 104 127 126 M109 68 86 140"
                filter="url(#snapblur)"
              />
              <path d="M67 82 42 104 67 126 M127 82 152 104 127 126 M109 68 86 140" />
            </g>
          )}
        </g>
      ))}
    </g>
  );
}
function Migration() {
  return (
    <g>
      {[-1, 1].map((n) => (
        <g
          key={n}
          transform={
            "translate(" + (370 + n * 125) + " " + (152 - n * 26) + ")"
          }
        >
          {[64, 16, -32].map((y) => (
            <g key={y} transform={"translate(0 " + y + ")"}>
              <path
                d="M-78 0V33 A78 29 0 0 0 78 33V0"
                fill="url(#tloside)"
                stroke="#6aeed0"
                strokeWidth="1.5"
              />
              <ellipse
                rx="78"
                ry="29"
                stroke="url(#tloline)"
                fill="url(#tlotop)"
                strokeWidth="2"
              />
              <ellipse
                rx="64"
                ry="22"
                fill="none"
                stroke="#90f6df"
                opacity=".45"
              />
              <circle cx="-45" cy="40" r="2.8" fill="white" />
              <circle cx="-33" cy="43" r="2.8" fill="#9aedde" />
            </g>
          ))}
        </g>
      ))}
      <path
        d="M344 186L386 166M368 159L386 166L380 185"
        stroke="#c3fff9"
        strokeWidth="5.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}
function Analytics() {
  return (
    <g>
      <Slab id="sat" y={235} width={1.18} />
      {[49, 87, 121, 156].map((h, i) => (
        <g
          transform={"translate(" + (292 + i * 52) + " " + (281 - i * 24) + ")"}
          key={i}
        >
          <path
            d={
              "M-26 -11L0 1L26 -11V-" +
              h +
              "L0 -" +
              (h - 12) +
              "L-26 -" +
              h +
              "Z"
            }
            fill="url(#satside)"
            stroke="#6ccaff"
          />
          <path d={"M0 1V-" + (h - 12)} stroke="#a9e8ff" strokeWidth="1.3" />
          <path
            d="M-26 0L0 12 26 0 0 -12Z"
            transform={"translate(0 -" + h + ")"}
            fill="#87ddff"
            stroke="#d1f5ff"
            strokeWidth="1.8"
          />
        </g>
      ))}
    </g>
  );
}
const forms = {
  fer: Lakehouse,
  snap: Conversion,
  tlo: Migration,
  sat: Analytics,
};
export default memo(function ProjectArt({ id }: { id: string }) {
  const Shape = forms[id as ArtId];
  return (
    <div className="cover" aria-hidden="true">
      <svg viewBox="0 0 740 360" preserveAspectRatio="xMidYMid slice">
        <Surface id={id as ArtId} />
        <g className="object">
          <Shape />
        </g>
      </svg>
    </div>
  );
});
