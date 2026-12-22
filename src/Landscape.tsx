import React from "react";
import { useLanguage } from "./language";

// WMO codes shared by the current, hourly and weekly forecasts.
export function condition(code: number) {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Conditions unavailable";
}

export function BrandMark() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <g stroke="#ed8c20" strokeWidth="2.5" strokeLinecap="round">
        <path d="M20 3v3M8.7 7l2.1 2.3M31.3 7l-2.1 2.3M3 17l3 .6M37 17l-3 .6" />
      </g>
      <path d="M9.5 22a10.5 10.5 0 0 1 21 0q-4 2-10-1t-11 1Z" fill="#ffa930" />
      <path
        d="M3 27q8-5 17-1t17-1M7 33q6-4 13-1t13 0"
        fill="none"
        stroke="#13565b"
        strokeWidth="3.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WeatherIcon({
  code,
  night = false,
  size = 26,
}: {
  code: number;
  night?: boolean;
  size?: number;
}) {
  const { t } = useLanguage();
  const label = condition(code);
  if (label === "Conditions unavailable") return <span>—</span>;
  const clear = code <= 1;
  const wet = code >= 45;
  return (
    <svg
      aria-label={t(label)}
      role="img"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {code <= 2 && (
        <g
          transform={clear ? "translate(16 16)" : "translate(20 11) scale(.8)"}
        >
          {night ? (
            <g>
              <path
                d="M1-11A11 11 0 1 0 11 4Q-3 6 1-11Z"
                fill="#acbfe7"
                stroke="#445482"
              />
              <path d="M8-10v6m-3-3h6" stroke="#665895" />
            </g>
          ) : (
            <g stroke="#bc7016">
              <circle r="7.8" fill="#ffc052" />
              <path d="M0-11v-3M0 11v3M11 0h3M-11 0h-3M8-8l2-2M8 8l2 2M-8-8l-2-2M-8 8l-2 2" />
            </g>
          )}
        </g>
      )}
      {!clear && (
        <g
          transform={
            wet ? "translate(0 -4)" : code === 2 ? "translate(-1 2)" : ""
          }
        >
          {code === 3 && (
            <path
              d="M13 11a7 7 0 0 1 13 1 5 5 0 0 1 0 10H12"
              stroke="#577185"
              fill="#a6c0cd"
            />
          )}
          <path
            d="M8 25a5.8 5.8 0 0 1-.7-11.5 8.3 8.3 0 0 1 16.1 1.3A5.1 5.1 0 0 1 24 25Z"
            fill={wet ? "#afd0dd" : "#fffef8"}
            stroke="#3e596b"
          />
          <path d="M7 22h16q3 0 4-2" stroke="#c7dce6" strokeWidth="2.4" />
          {["Rain", "Drizzle"].includes(label) && (
            <path
              d="m10 28-2 4m9-4-2 4m9-4-2 4"
              stroke="#257ab0"
              strokeWidth="2.2"
            />
          )}
          {label === "Thunderstorm" && (
            <path
              d="M16 22l-4 7h4l-1 5 7-9h-5l2-3Z"
              stroke="#9d600d"
              fill="#ffbe23"
              strokeWidth="1.2"
            />
          )}
          {label === "Fog" && <path d="M5 28h18M9 32h19" stroke="#677782" />}
          {label === "Snow" && (
            <path
              d="M9 30h.1M16 32h.1M23 30h.1"
              stroke="#3982b0"
              strokeWidth="3.1"
            />
          )}
        </g>
      )}
    </svg>
  );
}

// A small library of line drawings for the skyline.
function Charminar() {
  return (
    <g
      transform="translate(884 27)"
      stroke="#3d4649"
      strokeWidth="1.1"
      strokeLinejoin="round"
    >
      <defs>
        <path id="arch" d="M0 30V13Q0 7 10 1Q20 7 20 13V30" />
        <g id="spire">
          <path d="M-10 209l3-146H7l3 146" fill="var(--stone)" />
          <path d="M1 208V63H7l3 145" stroke="none" fill="var(--shadow)" />
          <path d="M-4 79v34m7-34v34M-4 139v56M4 139v56M0 11V1" fill="none" />
          <path d="M-8 37V26Q-9 18 0 13Q9 18 8 26V37Z" fill="var(--stone)" />
          <path
            d="M-10 27Q-12 18 0 12Q12 18 10 27L6 31H-6Z"
            fill="var(--shadow)"
          />
          <path
            d="M-8 24Q-8 18 0 14Q-5 20-4 26"
            stroke="none"
            fill="var(--stone)"
          />
          <circle cy="9" r="2.3" fill="var(--stone)" />
          {[36, 63, 119].map((y) => (
            <g transform={"translate(0 " + y + ")"} key={y}>
              <path d="M-10 -3h20v7l-5 6H-5l-5-6Z" fill="var(--shadow)" />
              <path d="M-12 -4h24v6h-24ZM-12 2h24" fill="var(--stone)" />
              <path d="M-9-2h18" strokeWidth="1.6" strokeDasharray="1 2" />
            </g>
          ))}
          {[-5, 0, 5].map((x) => (
            <use
              key={x}
              href="#arch"
              fill="#403d38"
              transform={"translate(" + (x - 1.55) + " 47) scale(.16 .35)"}
            />
          ))}
          <path d="M-11 163h22v4h-22ZM-11 192h22v3h-22Z" fill="var(--stone)" />
        </g>
      </defs>
      <use href="#spire" transform="translate(52 16) scale(.89)" />
      <use href="#spire" transform="translate(148 16) scale(.89)" />
      <path
        d="M17 211V98H149V208H121V175C121 160 111 149 96 142C80 150 70 160 70 175V211Z"
        fill="var(--shadow)"
      />
      <path
        d="M17 213V98H116V211H95V181C95 163 81 151 67 142C52 151 39 163 39 181V213Z"
        fill="var(--stone)"
      />
      <path
        d="M33 211V180Q33 154 67 136Q101 154 101 180V211M29 211V178Q29 151 67 132Q105 151 105 178V211"
        fill="none"
      />
      {[85, 104].map((y) => (
        <g key={y}>
          <path d={"M17 " + y + "h132v16H17Z"} fill="var(--stone)" />
          {Array.from({ length: 16 }, (_, i) => (
            <use
              key={i}
              href="#arch"
              transform={
                "translate(" +
                (23 + i * 7.7) +
                " " +
                (y + 3) +
                ") scale(.26 .32)"
              }
              fill="#4b4a43"
            />
          ))}
          <path d={"M17 " + (y + 15) + "h132v4H17Z"} fill="var(--shadow)" />
        </g>
      ))}
      <path d="M17 125h131M17 128h131M26 84h112" fill="none" strokeWidth="2" />
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          transform={"translate(" + (23 + i * 5.6) + " 85)"}
          d="M0 0l2-6 2 6Z"
          fill="var(--stone)"
        />
      ))}
      <circle cx="67" cy="116" r="10" fill="var(--shadow)" />
      <circle cx="67" cy="116" r="7" fill="#fee9af" />
      <path d="M67 111v6l4 1" fill="none" />
      <use href="#spire" x="16" />
      <use href="#spire" x="117" />
    </g>
  );
}

function WaterTower() {
  return (
    <g transform="translate(963 107)">
      <g stroke="var(--ink)" strokeWidth="4" fill="none">
        <path d="M-15 124l3-81H12l3 82M-20 45h40M-13 72h26m-27 26h28M0 45v78" />
        <path
          d="M-13 72l25-27M13 72L-14 98M-13 98l27 25M-20 49v68m4-68v68"
          strokeWidth="1.3"
        />
      </g>
      <path
        d="M-28 13Q-22-2 0-2Q23-2 28 13V36L14 45H-14L-28 36Z"
        fill="var(--stone)"
        stroke="var(--ink)"
      />
      <path
        d="M-4-1Q16 6 11 35L4 45H14L28 36V13Q23 0-4-1"
        fill="var(--shadow)"
      />
      <path
        d="M-29 15H29M-29 35H29M0-2v-16m-30 27H30"
        stroke="var(--ink)"
        strokeWidth="2"
      />
    </g>
  );
}

const row = (n: number) => Array.from({ length: n }, (_, i) => i);
function panorama(
  hyderabad: boolean,
  india: boolean,
  night: boolean,
  sky: string,
) {
  // Fixed seed keeps trees, windows and ripples still while the clock updates.
  let seed = 1729;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wet = ["Drizzle", "Rain", "Thunderstorm"].includes(sky);
  const cover = wet || sky === "Overcast" || sky === "Fog";
  const shore = 236;
  const grove = (
    x: number,
    y: number,
    w: number,
    h: number,
    n: number,
    color: string,
  ) => (
    <g fill={color}>
      {row(n).map((i) => {
        const r = rand() * h * 0.65 + h * 0.25;
        return (
          <use
            key={i}
            href="#tree"
            transform={
              "translate(" +
              Math.round(x + rand() * w) +
              " " +
              (y + Math.round(rand() * 8)) +
              ") scale(" +
              r / 50 +
              ")"
            }
          />
        );
      })}
    </g>
  );
  return (
    <svg
      viewBox="0 0 1240 320"
      className="scenery"
      aria-hidden="true"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id="air" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset=".68" stopColor="var(--horizon)" />
        </linearGradient>
        <linearGradient id="water" x2=".1" y2="1">
          <stop stopColor="var(--lake)" />
          <stop offset="1" stopColor="var(--near)" />
        </linearGradient>
        <path
          id="cloud"
          d="M0 35Q14 29 29 30Q38 21 49 24Q50 12 73 14Q83-1 101 3Q126-5 142 18Q159 12 172 24Q185 20 197 30L254 34L136 38L164 41L30 39L67 36Z"
        />
        <path id="bird" d="M0 1Q5-1 10 5Q14-2 23 0Q16 1 11 8L9 8Q5 2 0 1" />
        <g id="tree">
          <path d="M-4 5l3-59L3 5M0-9l-17-22 18 18 15-17-14 22Z" />
          <path d="M-10-12q-11 4-11-5-16-2-9-11-11-7 0-15-1-11 10-9 1-11 13-8 10-9 19 1 14-4 14 10 13 4 7 14 9 9-3 12-5 12-16 8Z" />
          {row(16).map((i) => (
            <circle
              key={i}
              cx={Math.cos(i) * 31}
              cy={-36 + Math.sin(i) * 22}
              r={rand() * 7 + 3}
            />
          ))}
        </g>
        <g id="palm" fill="currentColor">
          <path d="M-4 2Q5-65 0-130Q10-78 4 2Z" />
          {[-74, -38, -14, 19, 49, 78, 105, -106].map((a, i) => (
            <path
              key={i}
              transform={
                "translate(0 -122) rotate(" +
                a +
                ") scale(" +
                (i % 2 ? 1 : 0.78) +
                ")"
              }
              d="M0 0Q25-33 56 7Q50 3 43-2L47 6L35-4L39 5L29-6L31 1L25-7L23 1L21-7L16 0L15-6L10 0L11-5Z"
            />
          ))}
        </g>
      </defs>
      <rect width="1240" height="320" fill="url(#air)" />
      {night && (
        <g fill="#fff8cf">
          {row(80).map((i) => (
            <circle
              key={i}
              cx={430 + rand() * 840}
              cy={rand() * 165}
              r={rand() * 1.2 + 0.27}
            />
          ))}
        </g>
      )}
      {!wet && (
        <g opacity={cover ? 0.78 : 1}>
          <circle
            cx="758"
            cy="99"
            r={night ? 43 : 58}
            fill={night ? "#fff3c8" : "#ffb339"}
          />
          {night && (
            <g fill="#e5c795" opacity=".38">
              <circle cx="733" cy="86" r="6" />
              <circle cx="743" cy="78" r="3" />
              <circle cx="770" cy="119" r="9" />
            </g>
          )}
        </g>
      )}
      <g fill="var(--cloud)" opacity=".9">
        <use href="#cloud" transform="translate(453 68) scale(1.36 .99)" />
        <use href="#cloud" transform="translate(1023 21) scale(1.4 1.23)" />
        <use
          href="#cloud"
          transform="translate(854 29) scale(.47 .5)"
          opacity=".7"
        />
        <use
          href="#cloud"
          transform="translate(639 125) scale(.94 .55)"
          opacity=".95"
        />
        {cover && (
          <>
            <use href="#cloud" transform="translate(694 88) scale(1.28 1.19)" />
            <use href="#cloud" transform="translate(335 17) scale(1.74 1.3)" />
          </>
        )}
      </g>
      <path
        d="M0 151Q321 112 442 127T653 160T865 155Q886 145 908 149T1146 119L1240 90V239H0Z"
        fill="var(--distant)"
        opacity=".52"
      />
      <path
        d="M0 164L430 118Q470 131 490 126Q577 131 651 176T804 168Q888 118 1012 176Q1115 195 1240 123V239H0Z"
        fill="var(--distant)"
      />
      <path
        d="M0 185Q420 114 592 164Q659 184 760 204L905 187Q1021 187 1087 159T1240 128V238H0Z"
        fill="var(--mid)"
      />
      <g fill="var(--far)">
        {row(75).map((i) => {
          const x = 450 + i * 11,
            h = rand() * (hyderabad ? 61 : 30) + 11;
          return (
            <g key={i}>
              <rect x={x} y={230 - h} width={rand() * 20 + 5} height={h} />
              {i % 4 === 0 && (
                <rect x={x + 1} y={220 - h} width={6} height={12} />
              )}
            </g>
          );
        })}
      </g>
      {grove(380, 229, 920, 32, 90, "var(--forest)")}
      <rect y={shore} width="1240" height="94" fill="url(#water)" />
      {row(140).map((i) => {
        const x = 400 + rand() * 840;
        return (
          <rect
            key={i}
            x={x}
            y={237 + rand() * 83}
            width={6 + rand() * 52}
            height={rand() * 1.9 + 0.3}
            opacity={rand() * 0.64}
            fill={
              Math.abs(x - 740) < 35 || i % 3 === 0
                ? "var(--horizon)"
                : "var(--forest)"
            }
          />
        );
      })}
      {row(35).map((i) => (
        <rect
          key={i}
          x={717 + rand() * 65}
          y={238 + rand() * 82}
          width={8 + rand() * 34}
          height={0.6 + rand() * 2}
          fill="var(--light)"
          opacity={rand() * 0.8}
        />
      ))}
      {hyderabad ? <Charminar /> : india ? <WaterTower /> : null}
      <g fill="var(--ink)">
        {[
          [614, 61, 0.68],
          [655, 47, 0.98],
          [637, 83, 0.49],
          [821, 92, 0.64],
          [848, 74, 0.82],
          [1087, 101, 0.6],
          [1103, 89, 0.43],
        ].map(([x, y, s]) => (
          <use
            key={x}
            href="#bird"
            transform={
              "translate(" +
              x +
              " " +
              y +
              ") scale(" +
              s +
              ") rotate(" +
              ((x % 32) - 16) +
              ")"
            }
          />
        ))}
      </g>
      {row(37).map((i) => {
        const x = 515 + i * 20;
        if ((hyderabad || india) && Math.abs(x - 947) < 66) return null;
        const h = 9 + rand() * 26,
          w = 17 + rand() * 26;
        return (
          <g key={i} transform={"translate(" + x + " " + (232 - h) + ")"}>
            <rect
              width={w}
              height={h}
              fill={i % 3 ? "var(--stone)" : "var(--plaster)"}
            />
            <rect width={w * 0.36} height={h} fill="var(--shadow)" />
            <path
              d={"M-2 0l11 -6h" + (w - 20) + "l13 6Z"}
              fill={i % 3 ? "var(--tile)" : "var(--ink)"}
            />
            {row(3).map((j) => (
              <rect
                key={j}
                x={3 + j * w * 0.29}
                y="4"
                width="3.5"
                height={h * 0.27}
                fill={night && rand() > 0.4 ? "#ffd788" : "var(--ink)"}
              />
            ))}
          </g>
        );
      })}
      <path
        d="M410 228L704 231L866 229L1049 227L1240 221V238H410Z"
        fill="var(--ink)"
      />
      {grove(590, 233, 127, 25, 11, "var(--forest)")}
      {grove(807, 232, 90, 24, 9, "var(--forest)")}
      {grove(1010, 233, 242, 42, 21, "var(--forest)")}
      {grove(384, 238, 221, 67, 26, "var(--ink)")}
      {grove(1041, 242, 220, 60, 29, "var(--ink)")}
      <path
        d="M0 202H531Q585 221 681 245L522 246L609 258L430 266H0ZM1240 230L1134 220L1018 244L1092 246L980 263L1240 274Z"
        fill="var(--ink)"
      />
      <g transform="translate(820 266)" fill="var(--ink)">
        <path d="M-28 -3Q-15 2 24-4L18 2H-19ZM-6-1V-31H-5V-1Z" />
        <path d="M-8-29V-6L-24-6ZM-3-23L11-7L-3-6Z" fill="var(--stone)" />
        <path d="M-20 4H13L1 6H-12Z" opacity=".58" />
      </g>
      {india && (
        <g color="var(--ink)">
          <use
            href="#palm"
            transform="translate(1089 241) rotate(-8) scale(.72)"
          />
          <use
            href="#palm"
            transform="translate(1122 241) rotate(-5) scale(.95)"
          />
          <use
            href="#palm"
            transform="translate(592 237) rotate(10) scale(.63)"
          />
        </g>
      )}
      <path
        d="M1240 239L1152 250L1098 248L1046 266L984 279L932 279L889 296L775 320H1240ZM0 272L493 257L555 277L597 278L691 320H0Z"
        fill="var(--deep)"
      />
      {grove(1120, 276, 170, 109, 16, "var(--deep)")}
      {grove(928, 294, 205, 42, 19, "var(--deep)")}
      {grove(341, 310, 256, 63, 19, "var(--deep)")}
      {india && (
        <g color="var(--deep)">
          <use
            href="#palm"
            transform="translate(1202 268) rotate(-12) scale(1.52)"
          />
          <use
            href="#palm"
            transform="translate(1196 259) rotate(5) scale(1.3)"
          />
        </g>
      )}
      <g fill="none" stroke="var(--deep)" strokeWidth="1.6">
        {row(90).map((i) => {
          const x = 878 + rand() * 385;
          return (
            <path
              key={i}
              d={
                "M" +
                x +
                " 323q-2 -16 " +
                (rand() * 36 - 18) +
                " " +
                (-rand() * 49 - (x - 878) * 0.13)
              }
            />
          );
        })}
      </g>
      {(wet || sky === "Snow") && (
        <g
          stroke="white"
          strokeWidth={wet ? 1 : 3}
          strokeLinecap="round"
          opacity=".56"
        >
          {row(170).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (368 + rand() * 900) +
                " " +
                rand() * 320 +
                (wet ? "l-3 9" : "v.5")
              }
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export const Landscape = React.memo(function Landscape({
  latitude,
  longitude,
  india,
  night,
  sky,
}: {
  latitude: number;
  longitude: number;
  india: boolean;
  night: boolean;
  sky: string;
}) {
  const hyderabad =
    Math.abs(latitude - 17.385) < 0.3 && Math.abs(longitude - 78.486) < 0.3;
  return panorama(hyderabad, india, night, sky);
});
