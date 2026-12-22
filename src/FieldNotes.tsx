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
          <small>{summary}</small>
          <p>{tip}</p>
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
    <section className="field">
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
type Month = { month: string; temp: number; rain: number };
async function historyFor(
  place: Place,
  year: number,
  signal: AbortSignal,
): Promise<Month[]> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    start_date: year + "-01-01",
    end_date: year + "-12-31",
    daily: "temperature_2m_mean,rain_sum",
    timezone: "auto",
  });
  const response = await fetch(
    "https://archive-api.open-meteo.com/v1/archive?" + params,
    { signal },
  );
  if (!response.ok) throw Error("Archive unavailable");
  const { daily } = await response.json();
  return Array.from({ length: 12 }, (_, i) => {
    const indexes = daily.time
      .map((date: string, j: number) =>
        Number(date.slice(5, 7)) === i + 1 ? j : -1,
      )
      .filter((j: number) => j >= 0);
    if (indexes.length !== new Date(year, i + 1, 0).getDate())
      throw Error("Missing dates");
    const sum = (key: string) =>
      indexes.reduce((total: number, j: number) => {
        const value = daily[key][j];
        if (!Number.isFinite(value)) throw Error("Missing reading");
        return total + value;
      }, 0);
    return {
      month: new Date(year, i, 1).toLocaleString("en", { month: "short" }),
      temp: Math.round((sum("temperature_2m_mean") * 10) / indexes.length) / 10,
      rain: Math.round(sum("rain_sum")),
    };
  });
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
  const monthName = (i: number) =>
    new Date(2020, i, 1).toLocaleString(locale, { month: "short" });
  const [year, setYear] = useState(new Date().getFullYear() - 2);
  const [rain, setRain] = useState(false);
  const [data, setData] = useState<any[]>([]),
    [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    setFailed(false);
    setData([]);
    if (demo) {
      setData(sample.map((d) => ({ month: d.m, current: rain ? d.r : d.t })));
      return;
    }
    const controller = new AbortController();
    const key = rain ? "rain" : "temp";
    Promise.all(
      [year, year - 1].map((y) => historyFor(place, y, controller.signal)),
    )
      .then(([a, b]) => {
        if (!controller.signal.aborted)
          setData(
            a.map((m, i) => ({
              month: m.month,
              current: m[key],
              previous: b[i][key],
            })),
          );
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [place, demo, year, rain, sample, attempt]);
  const peak = data.length
    ? data.reduce((a, b) => (a.current > b.current ? a : b))
    : null;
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
              onChange={(e) => setYear(+e.target.value)}
            >
              {Array.from(
                { length: 10 },
                (_, i) => new Date().getFullYear() - 2 - i,
              ).map((y) => (
                <option key={y} value={y}>
                  {y} vs {y - 1}
                </option>
              ))}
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
      ) : peak ? (
        <>
          <p>
            {demo ? (
              t("Sample data")
            ) : (
              <>
                <b style={{ color: "#81cbff" }}>● {year}</b>　
                <b style={{ color: "#ffc276" }}>● {year - 1}</b>
              </>
            )}{" "}
            · {t(rain ? "Wettest month" : "Warmest month")} {demo ? "" : year} ·{" "}
            {monthName(data.indexOf(peak))} ({peak.current}
            {rain ? " mm" : "°C"}).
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
