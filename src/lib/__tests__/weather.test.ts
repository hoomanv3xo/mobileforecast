import { describeWeather, getForecast, placeLabel, searchCities } from "../weather";

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  (globalThis as any).fetch = mockFetch;
});

describe("describeWeather", () => {
  it.each([
    [0, "Clear sky"],
    [2, "Partly cloudy"],
    [45, "Fog"],
    [53, "Drizzle"],
    [63, "Rain"],
    [75, "Snow"],
    [81, "Rain showers"],
    [86, "Snow showers"],
    [96, "Thunderstorm"],
  ])("maps weather code %i to %s", (code, expected) => {
    expect(describeWeather(code)).toBe(expected);
  });

  it("returns Unknown for a code with no mapping", () => {
    expect(describeWeather(10)).toBe("Unknown");
  });
});

describe("placeLabel", () => {
  it("joins name, region, and country", () => {
    expect(placeLabel({ name: "Toronto", region: "Ontario", country: "Canada" })).toBe(
      "Toronto, Ontario, Canada"
    );
  });

  it("skips missing parts", () => {
    expect(placeLabel({ name: "Toronto", country: "Canada" })).toBe("Toronto, Canada");
    expect(placeLabel({ name: "Toronto" })).toBe("Toronto");
  });
});

describe("searchCities", () => {
  it("returns an empty list without calling the API for a blank query", async () => {
    expect(await searchCities("   ")).toEqual([]);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("maps API results into places", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          { id: 1, name: "Toronto", admin1: "Ontario", country: "Canada", latitude: 43.7, longitude: -79.4 },
        ],
      }),
    });
    expect(await searchCities("Toronto")).toEqual([
      { id: 1, name: "Toronto", region: "Ontario", country: "Canada", lat: 43.7, lon: -79.4 },
    ]);
    expect(mockFetch.mock.calls[0][0]).toContain("name=Toronto");
  });

  it("returns an empty list when the API finds nothing", async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });
    expect(await searchCities("zzzzqq")).toEqual([]);
  });

  it("throws when the request fails", async () => {
    mockFetch.mockResolvedValue({ ok: false });
    await expect(searchCities("Toronto")).rejects.toThrow("Could not search cities");
  });
});

describe("getForecast", () => {
  it("requests the right coordinates and unit", async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ current: {}, daily: {} }) });
    await getForecast(43.7, -79.4, "fahrenheit");
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain("latitude=43.7");
    expect(url).toContain("longitude=-79.4");
    expect(url).toContain("temperature_unit=fahrenheit");
  });

  it("throws when the request fails", async () => {
    mockFetch.mockResolvedValue({ ok: false });
    await expect(getForecast(1, 2, "celsius")).rejects.toThrow("Could not load weather");
  });
});
