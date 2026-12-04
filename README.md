# WeatherGPT Frontend (React + Vite)

Responsive weather dashboard with live forecasts from Open-Meteo and location search.
https://forecastgpt.vercel.app/

## Run locally
1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. In terminal run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the URL printed by Vite (usually http://localhost:5173).

## What's implemented
- Responsive dashboard layout and mobile sidebar
- City search using Open-Meteo geocoding and current location using browser geolocation
- Live current conditions, hourly forecast, and 7-day forecast, including local time, sunrise, sunset, humidity, wind, pressure, UV, and visibility where available
- Automatic forecast refresh every 15 minutes
- Weather-aware assistant responses based on the currently loaded forecast
- Dashboard labels, weather descriptions, forecast answers, and date/time formatting follow the selected language (English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Punjabi, Gujarati, or Odia); the selection is remembered in this browser
- Voice input via browser Web Speech API when supported
- Climate charts with clearly labeled illustrative sample values

## Data and limitations
Live forecast data is provided by [Open-Meteo](https://open-meteo.com/) and is refreshed periodically. Forecasts are model estimates, not guaranteed observations. The app does not provide official severe-weather alerts; consult your national meteorological service and local authorities for warnings. Climate charts remain illustrative and are not historical observations. Voice recognition is browser-dependent.

## Deploy with Vercel
Import [PathlavathChanti/forecastgpt-](https://github.com/PathlavathChanti/forecastgpt-) into Vercel and deploy with these settings:

- Framework preset: **Vite**
- Root directory: `./`
- Build command: `npm run build`
- Output directory: `dist`

Once connected, Vercel automatically deploys pushes to `main` and creates preview deployments for other branches and pull requests. Vercel displays the public site URL when the first deployment completes.
