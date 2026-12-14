# Pocket Forecast (mobileforecast)

A React Native weather app built with Expo and TypeScript. Search for a city, pick a match, and see current conditions plus a 7-day forecast. Save your favorite cities and they are still there the next time you open the app. It uses the free [Open-Meteo](https://open-meteo.com/) APIs, so no API key is needed.

I built it to get hands-on with mobile development after building the web version of the same idea ([React-Weather-Dashboard](https://github.com/hoomanv3xo/React-Weather-Dashboard)). The data layer was ported from that project; the navigation, screens, on-device storage, and tests are new.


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
- Saved cities stored on the device with AsyncStorage (save, reopen, and remove)
- Loading states, "City not found" handling, and a retry button when a request fails
- Handles the iPhone notch and status bar itself (safe-area insets)

## Tech

- React Native + Expo (SDK 58), TypeScript
- Expo Router (file-based navigation)
- AsyncStorage for on-device data
- Open-Meteo geocoding and forecast APIs (`fetch`)
- Jest (`jest-expo`) for unit tests

## Project structure

```
src/
  app/
    _layout.tsx        # navigation stack
    index.tsx          # search screen + saved cities
    forecast.tsx       # forecast screen
  lib/
    weather.ts         # API calls, types, weather-code descriptions
    savedCities.ts     # saved-city storage and list helpers
    __tests__/         # Jest tests for both modules
```

Network and storage code live in `src/lib`, separate from the screens, so they can be tested without rendering any UI.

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

## Tests

```bash
npm test
```

The Jest tests cover the weather-code descriptions, place labels, city search and forecast requests (with the network mocked), and the saved-city helpers and storage (with an in-memory stand-in for AsyncStorage).

## Roadmap

- [x] City search and 7-day forecast
- [x] Save favorite cities on the device (AsyncStorage)
- [x] Unit tests for the helper modules
- [ ] "Use my location" button
- [ ] Hourly temperature view

## Data

Weather data by [Open-Meteo.com](https://open-meteo.com/).

