import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addToList,
  cityKey,
  loadSavedCities,
  removeCity,
  removeFromList,
  saveCity,
  type SavedCity,
} from "../savedCities";

// Simple in-memory stand-in for AsyncStorage, so the tests need no native module
jest.mock("@react-native-async-storage/async-storage", () => {
  let store: Record<string, string> = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => (key in store ? store[key] : null)),
      setItem: jest.fn(async (key: string, value: string) => {
        store[key] = value;
      }),
      removeItem: jest.fn(async (key: string) => {
        delete store[key];
      }),
      clear: jest.fn(async () => {
        store = {};
      }),
    },
  };
});

const toronto: SavedCity = { key: "43.700,-79.400", name: "Toronto, Ontario, Canada", lat: 43.7, lon: -79.4 };
const paris: SavedCity = { key: "48.850,2.350", name: "Paris, France", lat: 48.85, lon: 2.35 };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("cityKey", () => {
  it("rounds coordinates to three decimals", () => {
    expect(cityKey(43.70011, -79.4163)).toBe("43.700,-79.416");
  });
});

describe("addToList / removeFromList", () => {
  it("adds a new city without changing the original list", () => {
    const original = [toronto];
    const next = addToList(original, paris);
    expect(next).toEqual([toronto, paris]);
    expect(original).toEqual([toronto]);
  });

  it("does not add the same city twice", () => {
    expect(addToList([toronto], toronto)).toEqual([toronto]);
  });

  it("removes a city by key", () => {
    expect(removeFromList([toronto, paris], toronto.key)).toEqual([paris]);
  });

  it("leaves the list alone when the key is not found", () => {
    expect(removeFromList([toronto], "nope")).toEqual([toronto]);
  });
});

describe("saved cities storage", () => {
  it("starts empty", async () => {
    expect(await loadSavedCities()).toEqual([]);
  });

  it("saves cities and loads them back", async () => {
    await saveCity(toronto);
    await saveCity(paris);
    expect(await loadSavedCities()).toEqual([toronto, paris]);
  });

  it("removes a saved city", async () => {
    await saveCity(toronto);
    await saveCity(paris);
    expect(await removeCity(toronto.key)).toEqual([paris]);
    expect(await loadSavedCities()).toEqual([paris]);
  });

  it("ignores corrupted storage", async () => {
    await AsyncStorage.setItem("savedCities", "{not valid json");
    expect(await loadSavedCities()).toEqual([]);
  });

  it("drops invalid entries from stored data", async () => {
    await AsyncStorage.setItem("savedCities", JSON.stringify([toronto, { name: "broken" }]));
    expect(await loadSavedCities()).toEqual([toronto]);
  });
});
