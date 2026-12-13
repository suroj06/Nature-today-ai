# Nature Today — AI Outdoor Dashboard

A responsive, Vercel-ready outdoor dashboard with a built-in AI guide.

## Included
- Calm responsive dashboard with Outdoor Index, weather, wind, daylight, AQI, moon phase, river/soil/bird indicators, AQI history, and trail feature.
- Live weather and air-quality data from the free Open-Meteo APIs.
- Optional browser geolocation (the app works if permission is declined).
- Nature Today chat panel with built-in browser-based demo replies. It works without an API key or serverless AI function; it is a guided demo assistant, not a generative AI model.
- Vercel deployment configuration.

## Deploy to Vercel
1. Unzip this project.
2. Import the folder into a Git repository, or drag the project folder into Vercel's deployment flow.
3. Vercel detects the Vite app and builds the static frontend plus `/api/agent`.
4. The chat works without an API key using built-in demo replies. For open-ended generative AI answers, a separate AI provider and a securely configured server-side API key would be required.

## Run locally
```bash
npm install
npm run dev
```
For the Vercel serverless API locally, use:
```bash
npx vercel dev
```

## Data notes
Weather and US AQI are fetched from Open-Meteo. The river level, soil moisture, bird sightings, moon phase, and trail content are currently illustrative/demo UI values. Do not rely on demo indicators for outdoor safety. Replace them with trusted local data sources before presenting them as live measurements.

## Customize
- Edit `index.html` for content and dashboard cards.
- Edit `style.css` for visual styling.
- Edit `main.js` for frontend data and assistant behavior.
- Edit `main.js` to change the built-in demo assistant replies. An optional server-side API can be added later for generative AI.
