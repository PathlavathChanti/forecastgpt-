// Illustrative Hyderabad readings. Day cards and hourly views use the same data.
export function demoForecast() {
  const inHyderabad = new Date(Date.now() + 5.5 * 3600000);
  const hour = inHyderabad.getUTCHours();
  const dates = Array.from({ length: 7 }, (_, i) =>
    new Date(+inHyderabad + i * 86400000).toISOString().slice(0, 10),
  );
  const high = [32, 30, 31, 34, 33, 32, 29];
  const low = [22, 21, 22, 24, 23, 21, 20];
  const rain = [65, 78, 25, 5, 10, 35, 84];
  const codes = [2, 61, 2, 0, 1, 3, 61];
  const time = dates.flatMap((date) =>
    Array.from(
      { length: 24 },
      (_, i) => date + "T" + String(i).padStart(2, "0") + ":00",
    ),
  );
  const day = (i: number) => Math.floor(i / 24);
  const temperatures = time.map((_, i) => {
    const d = day(i);
    const h = i % 24;
    const fraction = (1 + Math.cos(((h - 15) * Math.PI) / 12)) / 2;
    return low[d] + fraction * (high[d] - low[d]);
  });
  const probability = time.map((_, i) =>
    Math.round(
      rain[day(i)] *
        [0.18, 0.2, 0.18, 0.34, 0.72, 1, 0.61, 0.37][Math.floor((i % 24) / 3)],
    ),
  );
  const hourly = {
    time,
    temperature_2m: temperatures,
    wind_speed_10m: time.map((_, i) => 12 + (i % 7)),
    relative_humidity_2m: temperatures.map((t) => Math.round(90 - t)),
    surface_pressure: time.map((_, i) => 952 + Math.round(Math.cos(i / 3) * 2)),
    is_day: time.map((_, i) => Number(i % 24 >= 7 && i % 24 < 19)),
    weather_code: probability.map((p, i) =>
      p >= 70 ? 61 : p >= 50 ? 3 : codes[day(i)] === 61 ? 2 : codes[day(i)],
    ),
    precipitation_probability: probability,
    visibility: probability.map((p) => 10000 - 36 * p),
    uv_index: time.map((_, i) =>
      Math.max(0, Math.round(7 * Math.cos((((i % 24) - 12) * Math.PI) / 12))),
    ),
  };
  return {
    timezone: "Asia/Kolkata",
    current: {
      is_day: hourly.is_day[hour],
      time: time[hour],
      temperature_2m: temperatures[hour],
      apparent_temperature: temperatures[hour] + 1,
      weather_code: hourly.weather_code[hour],
      relative_humidity_2m: hourly.relative_humidity_2m[hour],
      wind_speed_10m: hourly.wind_speed_10m[hour],
      surface_pressure: hourly.surface_pressure[hour],
    },
    hourly,
    daily: {
      time: dates,
      weather_code: codes,
      temperature_2m_max: high,
      temperature_2m_min: low,
      precipitation_probability_max: rain,
      sunrise: dates.map((d) => d + "T06:15"),
      sunset: dates.map((d) => d + "T18:42"),
    },
  };
}
