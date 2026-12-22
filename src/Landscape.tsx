import React from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";
import { useLanguage } from "./language";
// Map WMO codes consistently in the current, hourly and weekly views.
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

export function WeatherIcon({
  code,
  night = false,
  size = 24,
}: {
  code: number;
  night?: boolean;
  size?: number;
}) {
  const { t } = useLanguage();
  const label = condition(code);
  const icons = {
    "Clear sky": night ? Moon : Sun,
    "Mainly clear": night ? Moon : Sun,
    "Partly cloudy": night ? CloudMoon : CloudSun,
    Overcast: Cloud,
    Fog: CloudFog,
    Drizzle: CloudDrizzle,
    Rain: CloudRain,
    Snow: CloudSnow,
    Thunderstorm: CloudLightning,
  };
  const Icon = icons[label];
  if (!Icon) return <span>—</span>;
  const cool = night || code >= 3;
  return (
    <Icon
      aria-label={t(label)}
      role="img"
      size={size}
      style={{ color: cool ? "#aadaff" : "#ffca74" }}
    />
  );
}

// Seeded terrain keeps the skyline stable across renders.
function landscape() {
  let seed = 87;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ridges = [
    "#9785ad",
    "#716fa1",
    "#47588b",
    "#283f70",
    "#142950",
    "#091b36",
  ].map((fill, i) => {
    let y = 100,
      noise = 0,
      path = "M0 320",
      trees = [];
    for (let x = 0; x <= 1200; x += 3) {
      noise = noise * 0.94 + random() * 6 - 3;
      y =
        133 +
        i * 27 +
        noise +
        12 * Math.sin(x / 43 + i * 7) +
        6 * Math.cos(x / 17 + i) -
        Math.max(0, x - 935) * (0.23 + i * 0.045) -
        Math.max(0, 735 - x) * 0.23;
      path += " L" + x + " " + Math.round(y);
      if (i >= 3 && (x > 930 || x < 744)) {
        const h =
          (random() + 0.3) * (i - 2) * Math.max(2, Math.abs(x - 850) / 14);
        trees.push(
          <use
            key={x}
            href="#pine"
            transform={`translate(${x} ${y + 4}) scale(${h / 100})`}
          />,
        );
      }
    }
    return (
      <g key={i} fill={fill}>
        <path d={path + " V320Z"} />
        {trees}
      </g>
    );
  });
  return (
    <svg
      className="scenery"
      viewBox="0 0 1200 320"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      <defs>
        <path
          id="pine"
          d="M0 -100L-10 -64L-5 -67L-16 -40L-9 -44L-22 -12L-13 -17L-25 0H25L13 -17L22 -12L9 -44L16 -40L5 -67L10 -64Z"
        />
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#424f93" />
          <stop offset=".32" stopColor="#e1919f" />
          <stop offset=".55" stopColor="#ffcc91" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="#ffffba" />
          <stop offset="1" stopColor="#ffae70" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="320" fill="url(#sky)" />
      <circle cx="854" cy="117" r="177" fill="url(#glow)" />
      <circle cx="854" cy="117" r="40" fill="#fff6c9" />
      <g className="stars">
        {Array.from({ length: 100 }, (_, i) => (
          <circle
            key={i}
            cx={450 + ((i * 137) % 750)}
            cy={(i * i * 13) % 120}
            r={i % 3 === 0 ? 1.4 : 0.7}
            fill="white"
          />
        ))}
      </g>
      {Array.from({ length: 80 }, (_, i) => (
        <ellipse
          key={i}
          cx={random() * 1200}
          cy={random() * 145}
          rx={random() * 72}
          ry={random() * 2}
          fill="#ffe2ba"
          opacity=".16"
        />
      ))}
      {ridges.slice(0, 3)}
      <rect y="183" width="1200" height="140" fill="#8b81a4" />
      {Array.from({ length: 240 }, (_, i) => (
        <rect
          key={i}
          x={820 + (random() - 0.5) * random() * 540}
          y={183 + random() * 92}
          width={random() * 65}
          height="1.3"
          fill="#ffcf99"
          opacity={random() * 0.85}
        />
      ))}
      {ridges.slice(3)}
      <path
        d="M696 74q6 -1 10 5q2 -7 11 -9M722 56q5 0 8 4q3 -6 9 -6M750 87q4 -1 7 3q2 -5 7 -6"
        stroke="#273455"
        fill="none"
        strokeWidth="2"
      />
    </svg>
  );
}
export const scenery = landscape();
