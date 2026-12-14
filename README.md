# Pocket Forecast (mobileforecast)

A small React Native weather app built with Expo and TypeScript. Search for a city, pick a match, and see current conditions plus a 7-day forecast. It uses the free [Open-Meteo](https://open-meteo.com/) APIs, so no API key is needed.

I built it to get hands-on with mobile development after building the web version of the same idea ([React-Weather-Dashboard](https://github.com/hoomanv3xo/React-Weather-Dashboard)). The data layer was ported from that project; the navigation, screens, and touch UI are new.

## Screenshots

| Search | Forecast |
|---|---|
| ![Search screen](docs/search.png) | ![Forecast screen](docs/forecast.png) |

| Save1 | save2 |
|---|---|
| ![Save1 screen](docs/save1.png) | ![Save2 screen](docs/save2.png) |
## Features

- City search against the Open-Meteo geocoding API (up to 5 matches, with region and country)
- Current temperature, feels-like, humidity, wind, and conditions
- 7-day forecast with daily high/low and a plain-language weather description
- Celsius / Fahrenheit toggle
- Loading states, "City not found" handling, and a retry button when a request fails
- Handles the iPhone notch and status bar itself (safe-area insets)
- Save favorite cities on the device (stored with AsyncStorage)

## Tech

- React Native + Expo (SDK 58), TypeScript
- Expo Router (file-based navigation)
- Open-Meteo geocoding and forecast APIs (`fetch`)

## Project structure

```
src/
  app/
    _layout.tsx     # navigation stack
    index.tsx       # search screen
    forecast.tsx    # forecast screen
  lib/
    weather.ts      # API calls, types, weather-code descriptions
```

All network code lives in `src/lib/weather.ts`, separate from the screens.

## Run it locally

You need Node.js, the **Expo Go** app on your phone, and a free [Expo account](https://expo.dev) (SDK 58 asks you to be signed in).

```bash
git clone https://github.com/hoomanv3xo/mobileforecast.git
cd mobileforecast
npm install
npx expo login
npx expo start
```

Scan the QR code with your phone's camera (or from Expo Go). Your phone and computer must be on the same Wi-Fi, and on iPhone you must allow Expo Go to use the local network.

## Roadmap

- [x] ...
- [ ] Hourly temperature view
- [ ] Unit tests for the formatting helpers

## Data

Weather data by [Open-Meteo.com](https://open-meteo.com/).
