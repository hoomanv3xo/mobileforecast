export type Unit = "celsius" | "fahrenheit";

export type Place = {
  id: number;
  name: string;
  region?: string;
  country?: string;
  lat: number;
  lon: number;
};

export type Forecast = {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
  };
};

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export function placeLabel(p: Pick<Place, "name" | "region" | "country">): string {
  return [p.name, p.region, p.country].filter(Boolean).join(", ");
}

// City name -> list of matching places
export async function searchCities(query: string, count = 5): Promise<Place[]> {
  const q = query.trim();
  if (!q) return [];
  const res = await fetch(`${GEO_URL}?name=${encodeURIComponent(q)}&count=${count}`);
  if (!res.ok) throw new Error("Could not search cities");
  const data = await res.json();
  return (data.results ?? []).map((r: any) => ({
    id: r.id,
    name: r.name,
    region: r.admin1,
    country: r.country,
    lat: r.latitude,
    lon: r.longitude,
  }));
}

// Coordinates -> current conditions + 7-day forecast
export async function getForecast(lat: number, lon: number, unit: Unit): Promise<Forecast> {
  const url =
    `${FORECAST_URL}?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum` +
    `&temperature_unit=${unit}&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not load weather");
  return res.json();
}

// WMO weather codes -> short description
export function describeWeather(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Unknown";
}
