import AsyncStorage from "@react-native-async-storage/async-storage";

export type SavedCity = {
  key: string;
  name: string;
  lat: number;
  lon: number;
};

const STORAGE_KEY = "savedCities";

// A stable id for a city, built from its coordinates
export function cityKey(lat: number, lon: number): string {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

// Pure helpers (no storage), easy to unit test later
export function addToList(list: SavedCity[], city: SavedCity): SavedCity[] {
  if (list.some((c) => c.key === city.key)) return list;
  return [...list, city];
}

export function removeFromList(list: SavedCity[], key: string): SavedCity[] {
  return list.filter((c) => c.key !== key);
}

function isValidCity(c: any): c is SavedCity {
  return (
    c &&
    typeof c.key === "string" &&
    typeof c.name === "string" &&
    typeof c.lat === "number" &&
    typeof c.lon === "number"
  );
}

export async function loadSavedCities(): Promise<SavedCity[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidCity) : [];
  } catch {
    return [];
  }
}

async function writeList(list: SavedCity[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage failed; the in-memory list still works for this session
  }
}

export async function saveCity(city: SavedCity): Promise<SavedCity[]> {
  const next = addToList(await loadSavedCities(), city);
  await writeList(next);
  return next;
}

export async function removeCity(key: string): Promise<SavedCity[]> {
  const next = removeFromList(await loadSavedCities(), key);
  await writeList(next);
  return next;
}
