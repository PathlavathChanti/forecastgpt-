import type { Translate } from "./language";
export type Day = {
  date: string;
  code: number;
  rain: number | null;
  high: number;
  low: number;
};
export type Check = { title: string; value: string; tip: string };
export const numberText = (n: number, unit = "") =>
  Number.isFinite(n) ? Math.round(n) + unit : "—";
export const clock = (s: string, locale: string) =>
  s
    ? new Date(s + "Z").toLocaleTimeString(locale, {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "UTC",
      })
    : "—";
export function advice(
  profile: number,
  rain: number | null,
  high: number,
  wind: number,
  t: Translate,
) {
  const wet = rain !== null && rain >= 50;
  return (
    t(
      [
        wet
          ? "Take an umbrella and plan a covered route."
          : high >= 35
            ? "Move strenuous outdoor tasks to cooler hours."
            : "Check the hourly chart before heading out.",
        wet
          ? "Check the rain-free interval on the product label before spraying."
          : "Check field moisture and the product label before irrigation or spraying.",
        "Check local marine forecasts and harbour warnings before departure. A land forecast cannot establish safety at sea.",
        wet
          ? "Allow extra travel time and avoid flooded crossings."
          : "Check conditions at your destination and along your route before departure.",
      ][profile],
    ) + (wind >= 35 ? " " + t("Secure loose outdoor objects.") : "")
  );
}
export function localChecks(current: any, hourly: any, start: number) {
  const checks: Check[] = [];
  const next = (key: string): number[] =>
    (hourly[key] ?? []).slice(start, start + 24).filter(Number.isFinite);
  const temperatures = [
    ...next("temperature_2m"),
    current.temperature_2m,
  ].filter(Number.isFinite);
  const rain = Math.max(...next("precipitation_probability")),
    high = Math.max(...temperatures),
    low = Math.min(...temperatures);
  const wind = Math.max(
    ...next("wind_speed_10m"),
    ...[current.wind_speed_10m].filter(Number.isFinite),
  );
  const codes = [current.weather_code, ...next("weather_code")];
  if (codes.some((c) => [95, 96, 99].includes(c)))
    checks.push({
      title: "Thunderstorm",
      value: "",
      tip: "Stay indoors during thunderstorms.",
    });
  if (wind >= 35)
    checks.push({
      title: "Strong wind",
      value: numberText(wind, " km/h") + " ≥ 35 km/h",
      tip: "Watch for falling branches.",
    });
  if (high >= 35)
    checks.push({
      title: "High temperature",
      value: numberText(high, "°C") + " ≥ 35°C",
      tip: "Take breaks in the shade and drink water.",
    });
  if (low <= 0)
    checks.push({
      title: "Freezing conditions",
      value: numberText(low, "°C") + " ≤ 0°C",
      tip: "Watch for icy roads.",
    });
  if (rain >= 50)
    checks.push({
      title: "Rain probability",
      value: numberText(rain, "%") + " ≥ 50%",
      tip: "Take an umbrella and plan a covered route.",
    });
  if (
    next("precipitation_probability").length < 24 ||
    next("temperature_2m").length < 24 ||
    next("weather_code").length < 24 ||
    next("wind_speed_10m").length < 24
  )
    checks.push({
      title: "Forecast unavailable",
      value: "",
      tip: "Local forecast checks only. Consult official warnings before making safety decisions.",
    });
  return checks;
}
export function checkText(notes: Check[], t: Translate) {
  return notes.length
    ? notes
        .map((n) => [t(n.title), n.value, t(n.tip)].filter(Boolean).join(" · "))
        .join("\n")
    : t("No thresholds crossed. Weather hazards are still possible.");
}
const topics = [
  [
    "week",
    /weekly|weekend|7.days|next week|सप्ताह|हफ्त|వారం|வாரம்/i,
    "Next 7 days",
    "Weekly forecast",
    "Next week",
    "7 days",
  ],
  [
    "alerts",
    /alert|warning|storm|thunder|flood|lightning|सतर्क|चेतावनी|హెచ్చరిక|తుఫాను|எச்சரிக்கை/i,
    "Alerts",
    "Storm",
    "Danger",
    "Weather alerts",
    "What are the local alerts?",
  ],
  [
    "sun",
    /sunrise|sunset|daylight|सूर्य|సూర్య/i,
    "Sunrise",
    "Sunset",
    "What time is sunset?",
  ],
  [
    "air",
    /air quality|pollution|aqi|प्रदूषण|కాలుష్య/i,
    "Air quality",
    "How is the air quality?",
  ],
  ["uv", /\buv\b|ultraviolet/i, "UV index", "What is the UV index?"],
  ["humidity", /humid|नमी|उमस|తేమ|ஈரப்பத/i, "Humidity", "What is the humidity?"],
  [
    "farm",
    /farm|crop|spray|irrigat|खेत|फसल|खेती|छिड़काव|పంట|వ్యవసాయ|விவசாய/i,
    "Farming",
    "Farmer",
    "Crops",
    "Spraying",
    "Is it a good day for farming?",
  ],
  [
    "fish",
    /fish|sail|sea\b|boat|मछ|చేప|మత్స్య|மீன/i,
    "Fishing",
    "Fishing boat",
    "Is it safe to fish?",
  ],
  [
    "travel",
    /travel|driv|trip|road|commute|outside|यात्रा|सफर|प्रयाण|ప్రయాణ|பயண/i,
    "Travel",
    "Driving",
    "Trip",
    "Outside",
    "Is it safe to travel this evening?",
    "Can I go outside?",
  ],
  [
    "wind",
    /wind|हवा(?!मान)|గాలి|காற்று|ಗಾಳಿ|കാറ്റ്|বাতাস|वारा/i,
    "Wind speed",
    "Windy",
    "Wind",
    "How strong is the wind?",
  ],
  [
    "rain",
    /\brain|umbrella|precip|barish|baarish|varsham|vaana|वर्षा|बारिश|बरस|వర్ష|వాన|மழை|ಮಳೆ|മഴ|পৃষ্টি|বৃষ্ট|পানী|বৃষ্টি|પાણી|વરસાદ|पाऊस|ਪਾਣੀ|ਮੀਂਹ|ବର୍ଷା|بارش/i,
    "Rain",
    "Rainfall",
    "Umbrella",
    "Rain probability",
    "Will it rain today?",
  ],
  [
    "temperature",
    /temp|hot|cold|heat|degrees|ताप|गर्मी|ఉష్ణోగ్రత|వేడి|வெப்ப/i,
    "Temperature",
    "Heat",
    "Hot",
    "Cold",
    "What is the temperature tomorrow?",
  ],
  ["pressure", /pressure/i, "Pressure"],
  ["visibility", /visibility|fog/i, "Visibility", "Fog"],
  [
    "weather",
    /weather|condition|forecast|today|मौसम|వాతావరణ|வானிலை/i,
    "Weather",
    "Forecast",
    "Today",
    "Explain today’s weather simply",
  ],
] as const;
export function interpret(question: string, t: Translate) {
  const q = question.toLowerCase();
  const contains = (word: string) => {
    const term = t(word)
      .toLowerCase()
      .replace(/[.।?!|]+$/u, "")
      .trim();
    if (!term) return false;
    if (word === "Wind" && q.includes(t("Weather").toLowerCase())) return false;
    if (term === "कल" || term === "کل")
      return q.split(/[^\p{L}\p{M}]+/u).includes(term);
    return q.includes(term);
  };
  const exact = topics.find(([, , ...keys]) =>
    keys.some((k) => t(k).toLowerCase() === q),
  );
  const topic =
    exact?.[0] ??
    topics.find(
      ([, pattern, ...keys]) => pattern.test(q) || keys.some(contains),
    )?.[0] ??
    "help";
  const index =
    /day after tomorrow|परसों|ఎల్లుండి/i.test(q) ||
    (t("Day after tomorrow") !== t("Tomorrow") &&
      contains("Day after tomorrow"))
      ? 2
      : /tomorrow|(?<![\p{L}\p{M}])कल(?![\p{L}\p{M}])|రేప|రేపు|repu|நாளை|ನಾಳೆ|നാളെ|আগামীকাল|उद्या|કાલે|ਕੱਲ੍ਹ|ଆସନ୍ତାକାଲି|(?<![\p{L}\p{M}])کل(?![\p{L}\p{M}])/iu.test(
            q,
          ) ||
          contains("Tomorrow") ||
          contains("Tomorrow morning") ||
          contains("Tomorrow's forecast") ||
          contains("What is the temperature tomorrow?")
        ? 1
        : 0;
  const period =
    q === t("Is it safe to travel this evening?").toLowerCase()
      ? "Evening"
      : (["Morning", "Afternoon", "Evening", "Night"].find(
          (p) => contains(p) || q.includes(p.toLowerCase()),
        ) ??
        (contains("Tonight") || /tonight|రాత్రి|रात/.test(q)
          ? "Night"
          : contains("This evening") || /शाम|సాయంత్రం/.test(q)
            ? "Evening"
            : undefined));
  const unavailable =
    /yesterday|last week|next month|last month|last year/i.test(q) ||
    (t("Yesterday") !== t("Tomorrow") && contains("Yesterday"));
  return { topic, index, period, unavailable };
}
export type Snapshot = {
  city: string;
  current: any;
  days: Day[];
  intent: ReturnType<typeof interpret>;
  checks: Check[];
  aq: number | null;
  uv: number;
  visibility: number;
  rain: number;
  sunrise: string[];
  sunset: string[];
  hours: {
    time: string;
    temp: number;
    wind: number;
    rain: number;
    humidity: number;
    uv: number;
  }[];
};
export function answer(
  s: Snapshot,
  t: Translate,
  locale: string,
  condition: (code: number) => string,
) {
  if (!s)
    return t(
      "Live weather data is not available right now. Please try again when the forecast has loaded.",
    );
  const { topic, index, period, unavailable } = s.intent;
  const d = s.days[index],
    c = s.current;
  const date = (day: Day) =>
    new Date(day.date + "T12:00:00Z").toLocaleDateString(locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  const daily = (day: Day) =>
    date(day) +
    " · " +
    t(condition(day.code)) +
    " · " +
    numberText(day.low, "°") +
    " – " +
    numberText(day.high, "°C") +
    " · " +
    t("Rain probability") +
    " " +
    numberText(day.rain, "%");
  const unknown = t("No forecast available for that period.");
  if (unavailable || !d) return s.city + " · " + unknown;
  if (topic === "week")
    return (
      s.city + " · " + t("Next 7 days") + "\n" + s.days.map(daily).join("\n")
    );
  const prefix =
    s.city + " · " + date(d) + (period ? " · " + t(period) : "") + "\n";
  const bounds: Record<string, number[]> = {
    Morning: [6, 12],
    Afternoon: [12, 17],
    Evening: [17, 21],
    Night: [21, 24],
  };
  const hours = s.hours.filter((h) => {
    const hour = Number(h.time.slice(11, 13));
    return (
      h.time.startsWith(d.date) &&
      (!period || (hour >= bounds[period][0] && hour < bounds[period][1]))
    );
  });
  const peak = (key: keyof Snapshot["hours"][number]) => {
    const v = hours
      .map((h) => (Number.isFinite(h[key]) ? Number(h[key]) : NaN))
      .filter(Number.isFinite);
    return v.length ? Math.max(...v) : null;
  };
  const now =
    t("Now") +
    " · " +
    t(condition(c.weather_code)) +
    " · " +
    numberText(c.temperature_2m, "°C") +
    " · " +
    t("Rain probability") +
    " " +
    numberText(s.rain, "%");
  if (period && !hours.length)
    return (
      prefix +
      unknown +
      "\n" +
      now +
      (topic === "travel"
        ? "\n" +
          t(
            "Check conditions at your destination and along your route before departure.",
          )
        : "")
    );
  const rain = period ? peak("rain") : d.rain,
    high = period ? peak("temp") : d.high;
  const range = index || period;
  const wind = range ? peak("wind") : c.wind_speed_10m;
  const wet = t("Maximum rain probability") + " " + numberText(rain, "%");
  const temp =
    t("Temperature") +
    " " +
    (period
      ? numberText(
          Math.min(...hours.map((h) => h.temp).filter(Number.isFinite)),
          "°",
        ) +
        " – " +
        numberText(high, "°C")
      : numberText(d.low, "°") + " – " + numberText(d.high, "°C"));
  switch (topic) {
    case "rain":
      return (
        prefix +
        (Number.isFinite(rain) && /^(hi|te|en)-/.test(locale)
          ? t("The highest chance of rain is {value}.").replace(
              "{value}",
              numberText(rain, "%"),
            )
          : wet) +
        (!range ? " · " + t("This hour") + " " + numberText(s.rain, "%") : "") +
        (rain >= 50
          ? "\n" + t("Take an umbrella and plan a covered route.")
          : "")
      );
    case "temperature":
      return (
        prefix +
        (!range
          ? t("Now") +
            " " +
            numberText(c.temperature_2m, "°C") +
            " · " +
            t("Feels like") +
            " " +
            numberText(c.apparent_temperature, "°C") +
            "\n"
          : "") +
        temp
      );
    case "sun":
      return (
        prefix +
        t("Sunrise") +
        " " +
        clock(s.sunrise[index], locale) +
        " · " +
        t("Sunset") +
        " " +
        clock(s.sunset[index], locale)
      );
    case "wind":
      return (
        prefix +
        t("Wind speed") +
        " " +
        (range ? "↑ " : t("Now") + " ") +
        numberText(wind, " km/h")
      );
    case "humidity":
      return (
        prefix +
        t("Humidity") +
        " " +
        (range ? "↑ " : "") +
        numberText(range ? peak("humidity") : c.relative_humidity_2m, "%")
      );
    case "uv":
      return (
        prefix +
        t("UV index") +
        " " +
        (range ? "↑ " : "") +
        numberText(range ? peak("uv") : s.uv)
      );
    case "air":
      return (
        prefix +
        (range || s.aq === null
          ? t("Air quality") + " · " + unknown
          : "US AQI " + s.aq)
      );
    case "pressure":
      return (
        prefix +
        (range
          ? unknown
          : t("Pressure") + " " + numberText(c.surface_pressure, " hPa"))
      );
    case "visibility":
      return (
        prefix +
        (range
          ? unknown
          : t("Visibility") +
            " " +
            (Number.isFinite(s.visibility)
              ? (s.visibility / 1000).toFixed(1) + " km"
              : "—"))
      );
    case "alerts":
      return (
        s.city +
        " · " +
        t("Next 24 hours") +
        "\n" +
        checkText(s.checks, t) +
        "\n" +
        t("Forecasts are estimates, not official warnings")
      );
    case "farm":
    case "travel":
    case "fish":
      return (
        prefix +
        wet +
        " · " +
        temp +
        "\n" +
        advice(
          topic === "farm" ? 1 : topic === "fish" ? 2 : 3,
          rain,
          high,
          wind,
          t,
        )
      );
    default:
      return (
        prefix +
        (!range ? now + "\n" : "") +
        temp +
        " · " +
        wet +
        (topic === "help" && !range
          ? "\n" +
            t(
              "I can help with local weather, rain, wind, temperature and travel.",
            ) +
            " " +
            t("Select a city above to ask about a different place.")
          : "")
      );
  }
}
