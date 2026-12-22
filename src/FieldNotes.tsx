import { useLanguage } from "./language";
import { advice, checkText, numberText, type Check } from "./weather";
import type { Place } from "./places";
import React, { useEffect, useState } from "react";
import {
  Sprout,
  Bus,
  Anchor,
  Footprints,
  Volume2,
  ArrowUpRight,
  Users,
} from "lucide-react";
const ClimateChart = React.lazy(() =>
  import("./App.jsx").then((module) => ({ default: module.ClimateChart })),
);
const profiles = [
  { name: "Daily plans", icon: Footprints },
  { name: "Farming", icon: Sprout },
  { name: "Fishing", icon: Anchor },
  { name: "Travel", icon: Bus },
];
export function Listen({
  text,
  locale = "en-IN",
}: {
  text: string;
  locale?: string;
}) {
  const { t } = useLanguage();
  const [error, setError] = useState(false);
  if (!window.speechSynthesis) return null;
  return (
    <button
      className="listen"
      onClick={() => {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = locale;
        utterance.onerror = (e) =>
          setError(!["canceled", "interrupted"].includes(e.error));
        speechSynthesis.speak(utterance);
      }}
    >
      <Volume2 size={16} />
      {t(error ? "Voice unavailable" : "Listen")}
    </button>
  );
}
export function useAir(place: Place, demo: boolean, update: string) {
  const [aq, setAq] = useState<{ place: Place; value: number } | null>(null);
  useEffect(() => {
    setAq(null);
    if (demo) return;
    const controller = new AbortController();
    const params = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: "us_aqi",
    });
    fetch("https://air-quality-api.open-meteo.com/v1/air-quality?" + params, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (!controller.signal.aborted && Number.isFinite(data.current?.us_aqi))
          setAq({ place, value: data.current.us_aqi });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [place, demo, update]);
  return demo ? 72 : aq?.place === place ? aq.value : null;
}
export function Planner({
  place,
  demo,
  rain,
  high,
  wind,
  profile,
  choose,
  alerts = false,
  checks,
  aq,
}: {
  place: Place;
  demo: boolean;
  rain: number;
  high: number;
  wind: number;
  profile: number;
  choose: (n: number) => void;
  alerts?: boolean;
  checks: Check[];
  aq: number | null;
}) {
  const { t, locale } = useLanguage();
  const summary = [
    place.name,
    t("Today") +
      " · " +
      t("Maximum rain probability") +
      " " +
      numberText(rain, "%"),
    t("High temperature") + " " + numberText(high, "°C"),
    t("Wind speed") + " " + numberText(wind, " km/h"),
  ].join(" · ");
  const tip = advice(profile, rain, high, wind, t);
  return (
    <section className="field">
      <div className="panel-head">
        <h2>{t(alerts ? "Local weather checks" : "Plan your day")}</h2>
        <div className="profiles">
          {profiles.map(({ name, icon: Icon }, i) => (
            <button
              key={name}
              aria-pressed={profile === i}
              onClick={() => choose(i)}
            >
              <Icon size={16} />
              {t(name)}
            </button>
          ))}
        </div>
      </div>
      <div className="field-row">
        <div>
          <p>{tip}</p>
          <small>{summary}</small>
          {profile === 2 && place.country_code === "IN" && (
            <a href="https://incois.gov.in/" target="_blank" rel="noreferrer">
              INCOIS <ArrowUpRight size={13} />
            </a>
          )}
        </div>
        <Listen
          locale={locale}
          text={
            summary + ". " + tip + (alerts ? ". " + checkText(checks, t) : "")
          }
        />
      </div>
      {!alerts ? (
        <div className="air">
          {t("Air quality")} · US AQI {aq ?? "—"} {demo && t("Sample")}{" "}
          <a href="https://open-meteo.com/en/docs/air-quality-api">
            CAMS · Open-Meteo <ArrowUpRight size={13} />
          </a>
        </div>
      ) : (
        <>
          <hr />
          <h3>
            {t("Next 24 hours")} · {place.name}
          </h3>
          <div aria-live="polite">
            {checks.length ? (
              checks.map((n) => (
                <div className="check" key={n.title}>
                  <strong>
                    {t(n.title)} {n.value}
                  </strong>
                  <p>{t(n.tip)}</p>
                </div>
              ))
            ) : (
              <p>
                {t(
                  "No thresholds crossed. Weather hazards are still possible.",
                )}
              </p>
            )}
          </div>
          <small>
            {t(
              "Local alerts use forecast thresholds. They are not government warnings.",
            )}
          </small>
        </>
      )}
    </section>
  );
}
export function Emergency({ place }: { place: Place }) {
  const { t } = useLanguage();
  const india = place.country_code === "IN";
  return (
    <section className="field emergency">
      <h2>
        {t("Emergency information")} · {place.name}
      </h2>
      <p>
        {t("Local emergency number")} ·{" "}
        {india ? (
          <a href="tel:112">India 112</a>
        ) : (
          <a
            href="https://www.itu.int/en/ITU-T/inr/Pages/E.129.aspx"
            target="_blank"
            rel="noreferrer"
          >
            ITU <ArrowUpRight size={13} />
          </a>
        )}
      </p>
      <div className="profiles">
        <a
          href={
            place.country_code === "IN"
              ? "https://mausam.imd.gov.in/"
              : "https://severeweather.wmo.int/"
          }
          target="_blank"
          rel="noreferrer"
        >
          {place.country_code === "IN" ? "IMD" : "WMO"} ·{" "}
          {t("Official warnings")} <ArrowUpRight size={15} />
        </a>
        {["Hospitals", "Emergency shelters"].map((label) => (
          <a
            key={label}
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(
                label + " near " + place.latitude + "," + place.longitude,
              )
            }
            target="_blank"
            rel="noreferrer"
          >
            {t(label)} <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
      <p>
        <small>
          {t(
            "Map links share the selected coordinates with Google Maps. Confirm shelter availability with local authorities.",
          )}
        </small>
      </p>
    </section>
  );
}

const students = [
  "Ankit Singh",
  "Sumanth Jupudi",
  "Shahid Mulla",
  "Shaik Jakeer Hussain",
  "Pathlavath Chanti",
  "Palakurthi Sampath Sai",
];
export function Team() {
  const { t } = useLanguage();
  return (
    <details className="team">
      <summary>
        <Users size={18} /> {t("Project team")} · Lovely Professional University{" "}
        <span>{t("6 students")}</span>
      </summary>
      <h3>ForecastGPT</h3>
      <p>
        An AI-Inspired Mobile Application for Weather Forecasting Alerts and
        Climate Information
      </p>
      <ol>
        {students.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ol>
      <small>Department of Computer Science · Punjab, India</small>
    </details>
  );
}

type Readings = { temp: number; rain: number };
type Comparison = {
  months: { current: Readings; previous: Readings }[];
  through: string;
  partial: boolean;
};
type Archive = {
  time: string[];
  temperature_2m_mean: (number | null)[];
  rain_sum: (number | null)[];
};
const daysInMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();
const twoDigits = (n: number) => String(n).padStart(2, "0");

function compareMonths(
  daily: Archive,
  year: number,
  endDate: string,
): Comparison {
  // The archive may lag by a few days. Only trim missing days at the end.
  const readings = new Map<string, Readings>();
  let through = "";
  daily.time.forEach((date, i) => {
    const temp = daily.temperature_2m_mean[i];
    const rain = daily.rain_sum[i];
    if (
      date > endDate ||
      temp == null ||
      rain == null ||
      !Number.isFinite(temp) ||
      !Number.isFinite(rain)
    )
      return;
    readings.set(date, { temp, rain });
    if (date.startsWith(year + "-") && date > through) through = date;
  });
  if (!through) throw Error("No completed days available for this year");

  const lastMonth = Number(through.slice(5, 7));
  const lastDay = Number(through.slice(8));
  const partial = lastDay < daysInMonth(year, lastMonth);
  function summarize(y: number, month: number) {
    // Match the cutoff for a partial month. Keep leap days in complete months.
    const days =
      partial && month === lastMonth ? lastDay : daysInMonth(y, month);
    const prefix = y + "-" + twoDigits(month) + "-";
    let temp = 0,
      rain = 0;
    for (let day = 1; day <= days; day++) {
      const reading = readings.get(prefix + twoDigits(day));
      if (!reading) throw Error("Incomplete monthly observations");
      temp += reading.temp;
      rain += reading.rain;
    }
    return {
      temp: Math.round((temp * 10) / days) / 10,
      rain: Math.round(rain),
    };
  }
  const months = Array.from({ length: lastMonth }, (_, i) => ({
    current: summarize(year, i + 1),
    previous: summarize(year - 1, i + 1),
  }));
  return { months, through, partial };
}

async function historyFor(
  place: Place,
  year: number,
  endDate: string,
  signal: AbortSignal,
): Promise<{ daily: Archive; timezone: string }> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    start_date: `${year - 1}-01-01`,
    end_date: endDate,
    daily: "temperature_2m_mean,rain_sum",
    timezone: "auto",
  });
  const response = await fetch(
    "https://archive-api.open-meteo.com/v1/archive?" + params,
    { signal },
  );
  if (!response.ok) throw Error("Archive unavailable");
  return response.json();
}
export function History({
  place,
  demo,
  sample,
}: {
  place: Place;
  demo: boolean;
  sample: { m: string; t: number; r: number }[];
}) {
  const { t, locale } = useLanguage();
  const [timeZone, setTimeZone] = useState<string>();
  const today = new Date().toLocaleDateString("sv-SE", { timeZone });
  const currentYear = Number(today.slice(0, 4));
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const year = selectedYear ?? currentYear;
  // ISO calendar dates are evaluated at UTC midnight to avoid daylight-saving shifts.
  const endDate =
    year === currentYear
      ? new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10)
      : year + "-12-31";
  const [rain, setRain] = useState(false);
  const [history, setHistory] = useState<Comparison | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    setFailed(false);
    setHistory(null);
    if (demo) return;
    const controller = new AbortController();
    historyFor(place, year, endDate, controller.signal)
      .then(({ daily, timezone }) => {
        if (controller.signal.aborted) return;
        setTimeZone(timezone);
        setHistory(compareMonths(daily, year, endDate));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [place, demo, year, endDate, attempt]);

  const monthName = (i: number) =>
    new Date(2020, i, 1).toLocaleString(locale, { month: "short" });
  const metric = rain ? "rain" : "temp";
  const data: { current: number; previous?: number }[] = demo
    ? sample.map((d) => ({ current: rain ? d.r : d.t }))
    : (history?.months ?? []).map((m) => ({
        current: m.current[metric],
        previous: m.previous[metric],
      }));
  const complete = !demo && history?.partial ? data.slice(0, -1) : data;
  const peak = complete.length
    ? complete.reduce((a, b) => (a.current > b.current ? a : b))
    : null;
  const shortDate = (date: string) =>
    new Date(date).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  return (
    <section className="field">
      <div className="panel-head">
        <h2>
          {place.name} ·{" "}
          {rain
            ? t("Monthly rainfall") + " (mm)"
            : t("Mean temperature") + " (°C)"}
        </h2>
        <div className="profiles">
          <button aria-pressed={!rain} onClick={() => setRain(false)}>
            {t("Temperature")}
          </button>
          <button aria-pressed={rain} onClick={() => setRain(true)}>
            {t("Rainfall")}
          </button>
          {!demo && (
            <select
              aria-label="Comparison years"
              className="mode"
              value={year}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSelectedYear(next === currentYear ? null : next);
              }}
            >
              {Array.from({ length: 12 }, (_, i) => currentYear - i).map(
                (y) => (
                  <option key={y} value={y}>
                    {y} vs {y - 1}
                  </option>
                ),
              )}
            </select>
          )}
        </div>
      </div>
      {failed ? (
        <p>
          {t("Historical data unavailable.")}{" "}
          <button className="mode" onClick={() => retry(attempt + 1)}>
            {t("Retry")}
          </button>
        </p>
      ) : data.length ? (
        <>
          <p
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "6px 18px",
            }}
          >
            {demo ? (
              t("Sample data")
            ) : (
              <>
                <b style={{ color: "#146765" }}>● {year}</b>
                <b style={{ color: "#99520d" }}>● {year - 1}</b>
                {history && !history.through.endsWith("-12-31") && (
                  <span style={{ color: "#52656d" }}>
                    {shortDate(year + "-01-01")} – {shortDate(history.through)}
                  </span>
                )}
              </>
            )}
            {peak && (
              <span>
                {t(rain ? "Wettest month" : "Warmest month")} {demo ? "" : year}{" "}
                · {monthName(data.indexOf(peak))} ({peak.current}
                {rain ? " mm" : "°C"})
              </span>
            )}
          </p>
          <React.Suspense fallback={<p>{t("Loading historical weather…")}</p>}>
            <ClimateChart
              data={data}
              demo={demo}
              year={year}
              monthName={monthName}
            />
          </React.Suspense>
        </>
      ) : (
        <p>{t("Loading historical weather…")}</p>
      )}
      {!demo && (
        <small>
          <a href="https://open-meteo.com/en/docs/historical-weather-api">
            Open-Meteo historical reanalysis
          </a>{" "}
          ·{" "}
          {t(
            "Two years show seasonal differences. Establishing climate trends requires a longer record.",
          )}
        </small>
      )}
    </section>
  );
}
