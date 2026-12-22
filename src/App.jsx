import React, { useRef, useState } from "react";
import { ChevronRight, Droplet } from "lucide-react";
import { condition, WeatherIcon } from "./Landscape";
import {
  Bar,
  BarChart,
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useLanguage } from "./language";
import { clock, numberText } from "./weather";

function HourlyChart({ data, mode }) {
  const { t } = useLanguage();
  const isTemp = mode === "temp";
  const unit = isTemp ? "°C" : "%";
  const color = isTemp ? "#d77a14" : "#237ba5";
  const label = t(isTemp ? "Temperature" : "Rain probability");
  const series = data.map((hour) => ({ ...hour, value: hour[mode] }));
  // Keep each point centred over its hour, including when the row scrolls.
  return (
    <div className="time-scroll" tabIndex={0} role="region" aria-label={label}>
      <div
        className="time-grid"
        dir="ltr"
        style={{ minWidth: data.length * 67 }}
      >
        <ResponsiveContainer width="100%" height={128}>
          <AreaChart
            data={series}
            margin={{ left: 0, right: 0, top: 24, bottom: 0 }}
          >
            <defs>
              <linearGradient id="forecast-fill" x2="0" y2="1">
                <stop stopColor={color} stopOpacity=".33" />
                <stop offset="1" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="#d9e2e4"
              strokeDasharray="3 6"
            />
            <XAxis hide dataKey="time" scale="band" />
            <YAxis
              hide
              domain={isTemp ? ["dataMin - 2", "dataMax + 1"] : [0, 100]}
            />
            <Tooltip
              contentStyle={{
                background: "#ffffff",
                border: "1px solid #ccd7dc",
                borderRadius: 12,
              }}
              formatter={(v) => [numberText(v, unit), label]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              fill="url(#forecast-fill)"
              dot={{ r: 3.5, fill: "#ffffff", strokeWidth: 2 }}
              isAnimationActive={false}
              label={{
                position: "top",
                offset: 9,
                fill: "#1b3541",
                fontWeight: 650,
                fontSize: 14,
                formatter: (v) => numberText(v, isTemp ? "°" : "%"),
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="hourly-scroll">
          {data.map((hour) => (
            <div key={hour.stamp} className={hour.now ? "hour now" : "hour"}>
              <span>{hour.time}</span>
              <WeatherIcon code={hour.code} night={hour.night} size={31} />
              <small>
                {isTemp && <Droplet size={12} />}
                {numberText(
                  isTemp ? hour.rain : hour.temp,
                  isTemp ? "%" : "°C",
                )}
              </small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ForecastExplorer({
  days,
  hourly,
  currentHour,
  loading,
}) {
  const { t, locale } = useLanguage();
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState("temp");
  const chart = useRef(null);
  const day = days[selected] || days[0];
  const dateLabel = (date, full = false) =>
    new Date(date + "T12:00:00Z").toLocaleDateString(locale, {
      weekday: "short",
      ...(full ? { day: "numeric", month: "short" } : {}),
      timeZone: "UTC",
    });
  const lows = days.map((d) => d.low).filter(Number.isFinite);
  const highs = days.map((d) => d.high).filter(Number.isFinite);
  const minimum = Math.min(...lows);
  const spread = Math.max(1, Math.max(...highs) - minimum);
  // Today starts at the current local hour. Future days use three-hour intervals.
  const hours = day
    ? hourly.time.flatMap((stamp, i) => {
        if (
          selected === 0
            ? i < currentHour || i >= currentHour + 8
            : !stamp.startsWith(day.date) ||
              Number(stamp.slice(11, 13)) % 3 !== 0
        )
          return [];
        const now = i === currentHour;
        return [
          {
            stamp,
            now,
            time: now ? t("Now") : clock(stamp, locale).replace(":00", ""),
            temp: hourly.temperature_2m[i],
            rain: hourly.precipitation_probability[i],
            code: hourly.weather_code[i],
            night: hourly.is_day?.[i] === 0,
          },
        ];
      })
    : [];
  function choose(index) {
    setSelected(index);
    if (window.matchMedia("(max-width:1100px)").matches)
      chart.current?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="outlook">
      <section ref={chart} className="timeline">
        <div className="panel-head">
          <h2 aria-live="polite">
            {selected > 0 && day
              ? dateLabel(day.date, true)
              : t("Hourly forecast")}
          </h2>
          <div className="switch">
            {["temp", "rain"].map((key) => (
              <button
                key={key}
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
              >
                {t(key === "temp" ? "Temperature" : "Rain probability")}
              </button>
            ))}
          </div>
        </div>
        {selected > 0 && day && (
          <div className="day-detail">
            <span>
              <WeatherIcon code={day.code} size={18} />
              {t(condition(day.code))}
            </span>
            <span>
              {numberText(day.low, "°")} – {numberText(day.high, "°C")}
            </span>
            <span>
              <Droplet size={14} />
              {numberText(day.rain, "%")}
            </span>
          </div>
        )}
        {hours.length ? (
          <HourlyChart key={day.date} data={hours} mode={mode} />
        ) : (
          <p className="no-results">
            {t(loading ? "Loading forecast…" : "Hourly forecast unavailable.")}
          </p>
        )}
      </section>
      <section>
        <div className="panel-head">
          <h2>{t("7-day forecast")}</h2>
        </div>
        <div className="weekly-card">
          {days.map((d, i) => (
            <button
              type="button"
              className="day"
              key={d.date}
              aria-pressed={selected === i}
              onClick={() => choose(i)}
            >
              <span className="day-name">
                {i === 0
                  ? t("Today")
                  : new Date(d.date + "T12:00:00Z").toLocaleDateString(locale, {
                      weekday: "long",
                      timeZone: "UTC",
                    })}
              </span>
              <WeatherIcon code={d.code} size={26} />
              <span className="rain-label">
                <Droplet size={12} />
                {numberText(d.rain, "%")}
              </span>
              <span className="range" dir="ltr">
                <span>{numberText(d.low, "°")}</span>
                <span className="range-bar">
                  {Number.isFinite(d.low) && Number.isFinite(d.high) && (
                    <i
                      style={{
                        left: ((d.low - minimum) * 100) / spread + "%",
                        width: ((d.high - d.low) * 100) / spread + "%",
                      }}
                    />
                  )}
                </span>
                <b>{numberText(d.high, "°")}</b>
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
          {!day && (
            <p className="no-results">
              {t(loading ? "Loading forecast…" : "Daily forecast unavailable.")}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export function ClimateChart({ data, demo, year, monthName }) {
  const { t } = useLanguage();
  // Recharts may skip ticks on narrow screens. Label the original months first.
  const months = data.map((entry, i) => ({ ...entry, month: monthName(i) }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={months}>
        <CartesianGrid vertical={false} stroke="#d6dfe0" />
        <XAxis dataKey="month" stroke="#55686f" fontSize={11} />
        <YAxis width={38} stroke="#55686f" fontSize={11} />
        <Tooltip
          contentStyle={{ background: "#fff" }}
          cursor={{ fill: "#eff4f3" }}
        />
        <Bar
          dataKey="current"
          name={demo ? t("Sample") : String(year)}
          fill="#157574"
          radius={[4, 4, 0, 0]}
        />
        {!demo && (
          <Bar
            dataKey="previous"
            name={String(year - 1)}
            fill="#e59b43"
            radius={[4, 4, 0, 0]}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}
