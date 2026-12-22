import {
  nearby,
  describe,
  findPlaces,
  shortcuts,
  type Place as Location,
} from "./places";
import { languages, Language, usePreferences, useLanguage } from "./language";
import {
  answer,
  interpret,
  clock,
  localChecks,
  type Snapshot,
  numberText,
} from "./weather";
import {
  Planner,
  Listen,
  Emergency,
  History,
  Team,
  useAir,
} from "./FieldNotes";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  ArrowUpRight,
  MapPin,
  CloudRain,
  Wind,
  Droplets,
  Thermometer,
  Gauge,
  Bell,
  MessageCircle,
  BarChart3,
  Mic,
  Send,
  ChevronRight,
  Sunrise,
  Sunset,
  Leaf,
  Globe2,
  LocateFixed,
  Sparkles,
} from "lucide-react";
import "./style.css";
import {
  scenery,
  WeatherIcon,
  condition as weatherDescription,
} from "./Landscape";
import { demoForecast } from "./demo";
import { CloudSun, RefreshCw } from "lucide-react";

const ForecastExplorer = React.lazy(() => import("./App.jsx"));
type Forecast = { current: any; hourly: any; daily: any; timezone: string };

const defaultLocation: Location = {
  name: "Hyderabad",
  country_code: "IN",
  admin1: "Telangana",
  latitude: 17.385,
  longitude: 78.486,
};
const climate = [
  { m: "Jan", t: 22, r: 8 },
  { m: "Feb", t: 24, r: 12 },
  { m: "Mar", t: 28, r: 18 },
  { m: "Apr", t: 32, r: 22 },
  { m: "May", t: 35, r: 30 },
  { m: "Jun", t: 30, r: 110 },
  { m: "Jul", t: 28, r: 180 },
  { m: "Aug", t: 27, r: 160 },
  { m: "Sep", t: 28, r: 130 },
  { m: "Oct", t: 27, r: 80 },
  { m: "Nov", t: 24, r: 25 },
  { m: "Dec", t: 22, r: 10 },
];
const starterQuestions = [
  "Will it rain today?",
  "Is it safe to travel this evening?",
  "Explain today’s weather simply",
  "What is the temperature tomorrow?",
  "What are the local alerts?",
];
function App() {
  const [location, setLocation] = useState<Location>(defaultLocation);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [demo, setDemo] = useState(false);

  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [weatherError, setWeatherError] = useState("");
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState<Location[]>([]);
  const [searchError, setSearchError] = useState("");
  const [section, setSection] = useState("Overview");
  const { lang, setLang, locale, t } = usePreferences();
  const [gps, setGps] = useState<Location | null>(null);
  const [showCities, setShowCities] = useState(false);
  const [searching, setSearching] = useState(false);
  const [enter, setEnter] = useState(false);
  const request = React.useRef(0);
  const chat = React.useRef<HTMLDivElement>(null);
  const formatClock = (time: string) => clock(time, locale);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<any[]>([]);

  const [profile, setProfile] = useState(0);
  const place = demo ? defaultLocation : location;
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const panel = chat.current;
    if (!panel) return;
    const reveal = () => {
      panel.scrollTop = panel.scrollHeight;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(panel);
    if (panel.lastElementChild) observer.observe(panel.lastElementChild);
    return () => observer.disconnect();
  }, [messages, section, lang]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (demo) {
      setForecast(demoForecast());
      setLoading(false);
      setWeatherError("");
      return;
    }
    const controller = new AbortController();
    let active = true;
    const loadForecast = async () => {
      setLoading(true);
      setWeatherError("");
      try {
        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
          current:
            "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure",
          hourly:
            "temperature_2m,precipitation_probability,weather_code,uv_index,visibility,is_day,wind_speed_10m,relative_humidity_2m,surface_pressure",
          daily:
            "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
          forecast_days: "7",
          timezone: "auto",
        });
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params}`,
          {
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(12000),
            ]),
          },
        );
        if (!response.ok)
          throw new Error(`Weather provider returned ${response.status}`);
        const data = await response.json();
        if (
          !Number.isFinite(data.current?.temperature_2m) ||
          !data.current?.time ||
          !data.hourly?.time?.length ||
          !data.daily?.time?.length ||
          !data.timezone ||
          !data.daily.temperature_2m_max ||
          !data.hourly.temperature_2m ||
          !data.daily.precipitation_probability_max ||
          !data.hourly.precipitation_probability
        ) {
          throw new Error("Weather provider returned incomplete forecast data");
        }
        if (active) setForecast(data);
      } catch (error) {
        if (
          active &&
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          setForecast(null);
          setWeatherError(
            "Live weather is unavailable. Check your connection and try again.",
          );
          console.error("Unable to load weather forecast:", error);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadForecast();
    const refresh = window.setInterval(loadForecast, 15 * 60 * 1000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(refresh);
    };
  }, [location, demo, retry]);

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      setSearching(false);
      setMatches([]);
      setSearchError("");
      return;
    }
    const controller = new AbortController();
    setSearching(true);
    setMatches([]);
    setSearchError("");
    const timer = setTimeout(async () => {
      try {
        const rows = await findPlaces(term, locale, controller.signal);
        if (!controller.signal.aborted) setMatches(rows);
      } catch {
        if (!controller.signal.aborted) setSearchError("Search unavailable");
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 270);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, locale]);
  const city = place.name;
  const current = forecast?.current;
  const currentHour =
    forecast && current
      ? Math.max(
          0,
          forecast.hourly.time.findIndex(
            (time: string) => time.slice(0, 13) >= current.time.slice(0, 13),
          ),
        )
      : 0;
  const dailyForecast = forecast
    ? forecast.daily.time.map((date: string, index: number) => ({
        date,
        code: forecast.daily.weather_code[index],
        high: forecast.daily.temperature_2m_max[index],
        low: forecast.daily.temperature_2m_min[index],
        rain: forecast.daily.precipitation_probability_max[index] ?? null,
      }))
    : [];
  const weatherCode = current?.weather_code ?? 0;
  const rainChance = forecast?.hourly.precipitation_probability[currentHour];
  const uv = forecast ? forecast.hourly.uv_index[currentHour] : null;
  const visibility = forecast ? forecast.hourly.visibility[currentHour] : null;
  const locationName =
    (place.gps && place.name !== "GPS" ? t("Near") + " " : "") +
    describe(place, locale);
  const checks = current
    ? localChecks(current, forecast.hourly, currentHour)
    : [];
  const aq = useAir(place, demo, current?.time);
  const localDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: forecast?.timezone || "UTC",
  }).format(now);
  const localTime = forecast
    ? new Intl.DateTimeFormat(locale, {
        hour: "numeric",
        minute: "2-digit",
        timeZone: forecast.timezone,
      }).format(now)
    : "";
  const updatedAt = current?.time ? formatClock(current.time) : "";

  const selectLocation = (next: Location) => {
    request.current++;
    setDemo(false);
    setQuery("");
    setMessages([]);
    setSearch("");
    setMatches([]);
    setSearchError("");
    setNotice("");
    setShowCities(false);
    setEnter(false);
    window.speechSynthesis?.cancel();
    if (next !== location || demo) {
      setForecast(null);
      setLoading(true);
      setLocation(next);
    } else if (!forecast) setRetry((n) => n + 1);
  };
  useEffect(() => {
    if (enter && !searching && matches.length) selectLocation(matches[0]);
  }, [enter, searching, matches]);
  const locate = () => {
    const seq = ++request.current;
    setSearch("");
    setEnter(false);
    if (!navigator.geolocation) {
      setNotice("Unable to locate you. Choose a city instead.");
      return;
    }
    setNotice("Finding your location…");
    setShowCities(false);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const found = await nearby(coords.latitude, coords.longitude);
        if (seq !== request.current) return;
        setGps(found);
        selectLocation(found);
      },
      (err) => {
        if (seq === request.current)
          setNotice(
            err.code === 1
              ? "Location access denied. Choose a city instead."
              : "Unable to locate you. Choose a city instead.",
          );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };
  useEffect(() => {
    let active = true;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((status) => {
        if (active && status.state === "granted" && request.current === 0)
          locate();
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const weatherAnswer = (s: Snapshot) =>
    answer(s, t, locale, weatherDescription);
  const capture = (intent: ReturnType<typeof interpret>) => {
    const h = forecast?.hourly;
    const snapshot: Snapshot = current
      ? {
          city: locationName,
          current,
          days: dailyForecast,
          checks,
          aq,
          uv,
          visibility,
          rain: forecast.hourly.precipitation_probability[currentHour],
          intent,
          sunrise: forecast.daily.sunrise,
          sunset: forecast.daily.sunset,
          hours: h.time
            .map((time: string, i: number) => ({
              time,
              temp: h.temperature_2m[i],
              rain: h.precipitation_probability[i],
              wind: h.wind_speed_10m?.[i],
              humidity: h.relative_humidity_2m?.[i],
              uv: h.uv_index[i],
            }))
            .slice(currentHour),
        }
      : null;
    return snapshot;
  };
  // Preserve the forecast behind each reply, even after the next refresh.
  useEffect(() => {
    if (!forecast) return;
    setMessages((items) =>
      items.some((m) => m.pending)
        ? items.map((m) =>
            m.pending
              ? { ...m, snapshot: capture(m.intent), pending: false }
              : m,
          )
        : items,
    );
  }, [forecast]);
  const send = (text = query) => {
    const q = text.trim();
    if (!q) return;
    const intent = interpret(q, t);
    const snapshot = capture(intent);
    setMessages((items) => [
      ...items.slice(-38),
      { role: "user", text: q },
      { role: "assistant", snapshot, intent, pending: !snapshot },
    ]);
    setQuery("");
    setSection("AI Assistant");
    if (section !== "AI Assistant") window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      chat.current?.parentElement
        ?.querySelector(".chat-input")
        ?.scrollIntoView({ block: "nearest" }),
    );
  };
  const voice = () => {
    const Speech =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!Speech) {
      setNotice("Voice unavailable");
      return;
    }
    const rec = new Speech();
    rec.lang = locale;
    rec.onresult = (event: any) => setQuery(event.results[0][0].transcript);
    rec.onerror = () => setNotice("Voice unavailable");
    rec.start();
  };
  const planning =
    current && dailyForecast.length ? (
      <Planner
        key={place.name}
        place={place}
        demo={demo}
        rain={dailyForecast[0].rain}
        high={dailyForecast[0].high}
        wind={current.wind_speed_10m}
        profile={profile}
        choose={setProfile}
        alerts={section === "Alerts"}
        checks={checks}
        aq={aq}
      />
    ) : null;
  const series = (name: string) =>
    forecast?.hourly[name]?.slice(currentHour, currentHour + 8) ?? [];
  const coordinates = (
    <a
      className="coordinates"
      dir="ltr"
      target="_blank"
      rel="noreferrer"
      title={t("View on map")}
      href={
        "https://www.openstreetmap.org/?mlat=" +
        place.latitude.toFixed(3) +
        "&mlon=" +
        place.longitude.toFixed(3) +
        "#map=12/" +
        place.latitude.toFixed(3) +
        "/" +
        place.longitude.toFixed(3)
      }
    >
      {Math.abs(place.latitude).toFixed(3)}°{place.latitude < 0 ? "S" : "N"} ·{" "}
      {Math.abs(place.longitude).toFixed(3)}°{place.longitude < 0 ? "W" : "E"}{" "}
      <ArrowUpRight size={13} />
    </a>
  );
  const nav = [
    { name: "Overview", icon: BarChart3 },
    { name: "AI Assistant", icon: MessageCircle },
    { name: "Alerts", icon: Bell },
    { name: "Climate Insights", icon: Leaf },
  ];

  return (
    <Language.Provider value={{ t, locale }}>
      <div
        className="app"
        dir={["Urdu", "Sindhi", "Kashmiri"].includes(lang) ? "rtl" : "ltr"}
      >
        <main className="main">
          <header className="topbar">
            <div className="brand">
              <CloudSun size={32} />
              ForecastGPT
            </div>
            <nav>
              {nav.map((item) => (
                <button
                  key={item.name}
                  aria-current={section === item.name ? "page" : undefined}
                  className={section === item.name ? "selected" : ""}
                  onClick={() => setSection(item.name)}
                >
                  <item.icon size={17} />
                  {t(item.name)}
                  {item.name === "Alerts" && checks.length > 0 && (
                    <span className="badge">{checks.length}</span>
                  )}
                </button>
              ))}
            </nav>
            <div className="top-actions">
              <Globe2 size={17} />
              <select
                value={lang}
                onChange={(event) => setLang(event.target.value)}
                aria-label="Language"
              >
                {Object.entries(languages).map(([key, [, name]]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </header>
          <div className="content">
            <div className="welcome">
              <div>
                <h1>
                  {section === "Overview" ? t("Weather overview") : t(section)}
                </h1>
                <span>
                  {localDate} {localTime && " · " + localTime}
                </span>
              </div>
              <div className="search-wrap">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => {
                    request.current++;
                    setNotice("");
                    setShowCities(false);
                    setEnter(false);
                    setMatches([]);
                    setSearch(event.target.value);
                  }}
                  onKeyDown={(event) =>
                    event.key === "Escape"
                      ? setSearch("")
                      : event.key === "Enter" && setEnter(true)
                  }
                  placeholder={t("Search a city or location…")}
                  aria-label={t("Search a city or location…")}
                />
                {search.trim().length >= 2 && (
                  <div className="search-results">
                    {matches.map((place, index) => (
                      <button
                        onClick={() => selectLocation(place)}
                        key={`${place.latitude}-${place.longitude}-${index}`}
                      >
                        <MapPin size={16} />
                        {place.name}
                        <span>
                          {[place.admin1, place.country || place.country_code]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </button>
                    ))}
                    {searchError && (
                      <div className="no-results">{t(searchError)}</div>
                    )}
                    {!searchError && matches.length === 0 && (
                      <div className="no-results">
                        {t(
                          searching
                            ? "Searching locations…"
                            : "No places found",
                        )}
                      </div>
                    )}
                  </div>
                )}
                {search && (
                  <button
                    type="button"
                    className="close-search"
                    aria-label={t("Search a city or location…")}
                    onClick={() => {
                      setSearch("");
                      setEnter(false);
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="place-actions">
                <button className="gps" onClick={locate}>
                  <LocateFixed size={16} />
                  {t("Use my location")}
                </button>
                <button
                  aria-expanded={showCities}
                  onClick={() => {
                    setShowCities(!showCities);
                    setSearch("");
                  }}
                >
                  <Globe2 size={16} />
                  {t("World cities")}
                </button>
              </div>

              <button
                className="mode"
                onClick={() => {
                  setForecast(null);
                  setMessages([]);
                  request.current++;
                  setEnter(false);
                  setShowCities(false);
                  setNotice("");
                  setQuery("");
                  setSearch("");
                  setDemo(!demo);
                  window.speechSynthesis?.cancel();
                }}
              >
                {t(demo ? "Exit demo" : "Demo mode")}
              </button>
            </div>
            {section !== "Overview" && (
              <div className="placebar">
                <div className="place-title" aria-live="polite">
                  <MapPin size={18} />
                  <div>
                    <small>
                      {t(place.gps ? "Current location" : "Forecast for")}
                    </small>
                    <strong>{locationName}</strong>
                  </div>
                </div>
                {coordinates}{" "}
              </div>
            )}
            {gps && !place.gps && (
              <button className="back-gps" onClick={() => selectLocation(gps)}>
                {t("Current location")} · {t("Near")} {gps.name}{" "}
                <ArrowUpRight size={13} />
              </button>
            )}
            {showCities && (
              <div className="world">
                {shortcuts.map((c) => (
                  <button key={c.name} onClick={() => selectLocation(c)}>
                    {describe(c, locale)}
                  </button>
                ))}
              </div>
            )}
            {["Bodo", "Kashmiri"].includes(lang) && (
              <small>* Partial translation · English fallback</small>
            )}
            {demo && (
              <p className="notice">{t("Demo readings for Hyderabad")}</p>
            )}
            {notice && (
              <div role="status" className="notice">
                {t(notice)}
              </div>
            )}
            {weatherError && (
              <div className="notice" role="alert">
                {t(weatherError)}{" "}
                <button className="mode" onClick={() => setRetry(retry + 1)}>
                  {t("Retry")}
                </button>
              </div>
            )}
            {section === "Overview" && (
              <>
                <div
                  data-condition={weatherDescription(weatherCode)}
                  className={
                    current?.is_day === 0
                      ? "weather-hero night"
                      : "weather-hero"
                  }
                >
                  {scenery}
                  <div className="haze" aria-hidden="true" />
                  {["Rain", "Drizzle", "Thunderstorm", "Snow"].includes(
                    weatherDescription(weatherCode),
                  ) && (
                    <div
                      className={
                        weatherDescription(weatherCode) === "Snow"
                          ? "flakes"
                          : "showers"
                      }
                      aria-hidden="true"
                    />
                  )}
                  <div className="scene-content">
                    <div className="city" aria-live="polite">
                      <div className="place-title">
                        <MapPin size={21} />
                        <strong>{locationName}</strong>
                      </div>
                      <span className="status">
                        {demo
                          ? t("Sample")
                          : current
                            ? t("LIVE FORECAST")
                            : loading
                              ? "…"
                              : "—"}
                      </span>
                      {!demo && (
                        <button
                          className="refresh"
                          aria-label={t("Refresh forecast")}
                          disabled={loading}
                          onClick={() => setRetry(retry + 1)}
                        >
                          <RefreshCw size={16} />
                        </button>
                      )}
                    </div>
                    <div className="map-row">
                      {place.gps && <span>{t("Current location")} · </span>}
                      {coordinates}
                    </div>
                    <div className="reading">
                      <strong>
                        {numberText(current?.temperature_2m)}
                        <sup>°C</sup>
                      </strong>
                      <div>
                        <h2>
                          {current ? (
                            <>
                              <WeatherIcon
                                code={weatherCode}
                                night={!current.is_day}
                                size={28}
                              />{" "}
                              {t(weatherDescription(weatherCode))}
                            </>
                          ) : loading ? (
                            t("Loading forecast…")
                          ) : (
                            t("Weather unavailable")
                          )}
                        </h2>
                        <div className="temp-meta">
                          {t("Feels like")}{" "}
                          {current
                            ? `${Math.round(current.apparent_temperature)}°`
                            : "—"}{" "}
                          ·{" "}
                          <span>
                            ↑ {numberText(dailyForecast[0]?.high)}° · ↓{" "}
                            {numberText(dailyForecast[0]?.low)}°
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="hero-footer">
                      <div>
                        <Sunrise size={18} />
                        <span>
                          {t("Sunrise")}{" "}
                          <b>
                            {forecast?.daily.sunrise[0]
                              ? formatClock(forecast.daily.sunrise[0])
                              : "—"}
                          </b>
                        </span>
                      </div>
                      <div>
                        <Sunset size={18} />
                        <span>
                          {t("Sunset")}{" "}
                          <b>
                            {forecast?.daily.sunset[0]
                              ? formatClock(forecast.daily.sunset[0])
                              : "—"}
                          </b>
                        </span>
                      </div>
                      <div className="hero-foot-right">
                        {demo
                          ? t("Sample")
                          : updatedAt
                            ? `${t("Provider update")} ${updatedAt} ${t("local")}`
                            : loading
                              ? t("Fetching latest forecast…")
                              : t("Update time unavailable")}{" "}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="metrics-grid">
                  <Metric
                    icon={<Droplets />}
                    series={series("relative_humidity_2m")}
                    label={t("Humidity")}
                    value={numberText(current?.relative_humidity_2m, "%")}
                    sub={t("Current relative humidity")}
                  />
                  <Metric
                    icon={<Wind />}
                    series={series("wind_speed_10m")}
                    label={t("Wind speed")}
                    value={numberText(current?.wind_speed_10m, " km/h")}
                    sub={t("Current surface wind")}
                  />
                  <Metric
                    icon={<CloudRain />}
                    series={series("precipitation_probability")}
                    label={t("Rain probability")}
                    value={numberText(rainChance, "%")}
                    sub={t("Current local hour")}
                  />
                  <Metric
                    icon={<Gauge />}
                    series={series("surface_pressure")}
                    label={t("Pressure")}
                    value={numberText(current?.surface_pressure, " hPa")}
                    sub={t("Surface pressure")}
                  />
                  <Metric
                    icon={<Thermometer />}
                    series={series("uv_index")}
                    label={t("UV index")}
                    value={Number.isFinite(uv) ? String(uv) : "—"}
                    sub={t("Hourly forecast")}
                  />
                  <Metric
                    icon={<Globe2 />}
                    series={series("visibility")}
                    label={t("Visibility")}
                    value={
                      !Number.isFinite(visibility)
                        ? "—"
                        : `${(visibility / 1000).toFixed(1)} km`
                    }
                    sub={t("Hourly forecast")}
                  />
                </div>
                {checks.length > 0 && (
                  <button
                    className="alertline"
                    onClick={() => {
                      setSection("Alerts");
                      window.scrollTo(0, 0);
                    }}
                  >
                    <Bell size={17} />
                    {city} · {t("Next 24 hours")} ·{" "}
                    {checks.map((n) => t(n.title)).join(" · ")}{" "}
                    <ChevronRight size={16} />
                  </button>
                )}
                <React.Suspense
                  fallback={
                    <p className="no-results">{t("Loading forecast…")}</p>
                  }
                >
                  <ForecastExplorer
                    key={[
                      place.latitude,
                      place.longitude,
                      dailyForecast[0]?.date,
                      demo,
                    ].join("-")}
                    days={dailyForecast}
                    hourly={forecast?.hourly}
                    currentHour={currentHour}
                    loading={loading}
                  />
                </React.Suspense>
                {planning}
                <div className="bottom-grid">
                  <div className="assistant-preview">
                    <div className="assistant-heading">
                      <div className="ai-badge">
                        <Sparkles size={18} />
                      </div>
                      <div>
                        <h3>{t("Ask ForecastGPT")}</h3>
                        <p>{t("Answers based on the current forecast.")}</p>
                      </div>
                    </div>
                    <div className="suggestions">
                      {starterQuestions.map((question) => (
                        <button
                          key={question}
                          onClick={() => send(t(question))}
                        >
                          {t(question)}
                          <ChevronRight size={15} />
                        </button>
                      ))}
                    </div>
                    <div className="chat-input">
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => event.key === "Enter" && send()}
                        placeholder={t("Ask about the weather…")}
                        aria-label={t("Ask about the weather…")}
                      />
                      <button
                        className="mic"
                        onClick={voice}
                        title={t("Voice input")}
                      >
                        <Mic size={18} />
                      </button>
                      <button
                        className="send"
                        onClick={() => send()}
                        title={t("Send")}
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="access-card">
                    <div className="access-icon">
                      <Globe2 size={21} />
                    </div>
                    <h3>{t("Weather for everyone")}</h3>
                    <p>
                      {t(
                        "Explore language options and voice input designed to make weather information more accessible.",
                      )}
                    </p>
                    <button
                      onClick={() => {
                        setSection("AI Assistant");
                        window.scrollTo(0, 0);
                      }}
                    >
                      {t("Try voice assistant")} <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
            {section === "AI Assistant" && (
              <div className="page-panel chat-page">
                <div className="page-head">
                  <div className="ai-badge">
                    <Sparkles />
                  </div>
                  <div>
                    <h2>{t("ForecastGPT Assistant")}</h2>
                    <p>
                      {t("Ask questions using everyday language")} · {city}
                    </p>
                  </div>
                </div>
                <div
                  className="chat-log"
                  ref={chat}
                  role="log"
                  aria-live="polite"
                >
                  {messages.length === 0 ? (
                    <div className="empty-chat">
                      <Sparkles size={34} />
                      <h3>{t("What would you like to know?")}</h3>
                      <p>
                        {t(
                          "Ask about rainfall, travel, farming, temperature or the weather forecast.",
                        )}
                      </p>
                      <div className="suggestions">
                        {starterQuestions.map((question) => (
                          <button
                            key={question}
                            onClick={() => send(t(question))}
                          >
                            {t(question)}
                            <ChevronRight size={15} />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    messages.map((message, index) => (
                      <div key={index} className={`message ${message.role}`}>
                        <div className="message-avatar">
                          {message.role === "user" ? t("You") : "✦"}
                        </div>
                        <div>
                          <label>
                            {message.role === "user" ? t("You") : "ForecastGPT"}
                          </label>
                          <p>
                            {message.role === "assistant"
                              ? message.pending && loading
                                ? t("Loading forecast…")
                                : weatherAnswer(message.snapshot)
                              : message.text}
                          </p>
                          {message.role === "assistant" && !message.pending && (
                            <Listen
                              text={weatherAnswer(message.snapshot)}
                              locale={locale}
                            />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {messages.length > 0 && (
                  <button
                    className="mode clear"
                    onClick={() => {
                      setMessages([]);
                      window.speechSynthesis?.cancel();
                    }}
                  >
                    {t("Clear chat")}
                  </button>
                )}
                <div className="chat-input large">
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && send()}
                    placeholder={t("Ask a weather question…")}
                    aria-label={t("Ask a weather question…")}
                  />
                  <button
                    className="mic"
                    onClick={voice}
                    title={t("Voice input")}
                  >
                    <Mic />
                  </button>
                  <button
                    className="send"
                    onClick={() => send()}
                    title={t("Send")}
                  >
                    <Send />
                  </button>
                </div>
                <p className="demo-note">
                  {t(
                    "Forecast-based information only; not an official advisory.",
                  )}
                </p>
              </div>
            )}
            {section === "Alerts" && (
              <>
                {planning || (
                  <p>
                    {t(loading ? "Loading forecast…" : "Forecast unavailable")}
                  </p>
                )}
                <Emergency place={place} />
              </>
            )}
            {section === "Climate Insights" && (
              <History
                key={place.name}
                place={place}
                demo={demo}
                sample={climate}
              />
            )}
            <Team />
            <footer>
              ForecastGPT · {demo ? t("Sample data") : t("Live forecast by")}{" "}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
              >
                Open-Meteo
              </a>
              <a
                href="https://www.geonames.org/"
                rel="noreferrer"
                target="_blank"
              >
                GeoNames CC BY 4.0
              </a>
              <span>{t("Forecasts are estimates, not official warnings")}</span>
            </footer>
          </div>
        </main>
      </div>
    </Language.Provider>
  );
}

function Metric({
  icon,
  label,
  value,
  sub,
  series,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  series: number[];
}) {
  const { t } = useLanguage();
  const min = Math.min(...series),
    span = Math.max(...series) - min;
  const trend =
    series.length > 1 && series.every(Number.isFinite)
      ? series
          .map((n, i) => {
            const y = span === 0 ? 13 : 23 - (20 * (n - min)) / span;
            return (i * 70) / (series.length - 1) + "," + y;
          })
          .join(" ")
      : "";
  return (
    <div className="metric" title={sub}>
      <div className="metric-icon">{icon}</div>
      <div className="metric-text">
        <span>{label}</span>
        <b>{value}</b>
      </div>
      {trend && (
        <svg
          className="spark"
          viewBox="0 0 70 26"
          role="img"
          aria-label={
            t("Hourly forecast") + " · " + label + " · " + series.join(", ")
          }
        >
          <polyline
            points={trend}
            stroke="currentColor"
            strokeWidth="2.4"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
