import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { describeWeather, getForecast, type Forecast, type Unit } from "../lib/weather";
import { cityKey, loadSavedCities, removeCity, saveCity } from "../lib/savedCities";

export default function ForecastScreen() {
  const insets = useSafeAreaInsets();
  const { name, lat, lon } = useLocalSearchParams<{ name: string; lat: string; lon: string }>();
  const [unit, setUnit] = useState<Unit>("celsius");
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);
  const key = cityKey(Number(lat), Number(lon));

  useEffect(() => {
    let cancelled = false;
    async function load() {
      console.log("loading forecast for", name, lat, lon, unit);
      setLoading(true);
      setError("");
      try {
        const data = await getForecast(Number(lat), Number(lon), unit);
        console.log("forecast loaded");
        if (!cancelled) setForecast(data);
      } catch (err) {
        console.log("forecast failed:", err);
        if (!cancelled) setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [lat, lon, unit, attempt]);

  useEffect(() => {
    let active = true;
    loadSavedCities().then((list) => {
      if (active) setSaved(list.some((c) => c.key === key));
    });
    return () => {
      active = false;
    };
  }, [key]);

  async function toggleSaved() {
    if (saved) {
      await removeCity(key);
      setSaved(false);
    } else {
      await saveCity({ key, name: name ?? "Saved city", lat: Number(lat), lon: Number(lon) });
      setSaved(true);
    }
  }

  const symbol = unit === "celsius" ? "°C" : "°F";
  const current = forecast?.current;
  const daily = forecast?.daily;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>
          {name ?? "Forecast"}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {loading && (
          <View style={styles.gap}>
            <ActivityIndicator />
            <Text style={styles.status}>Loading forecast...</Text>
          </View>
        )}

        {!!error && (
          <View style={styles.gap}>
            <Text style={styles.error}>{error}</Text>
            <Pressable style={styles.button} onPress={() => setAttempt((a) => a + 1)}>
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        )}

        {current && (
          <View style={styles.card}>
            <Text style={styles.temp}>
              {Math.round(current.temperature_2m)}
              {symbol}
            </Text>
            <Text style={styles.desc}>{describeWeather(current.weather_code)}</Text>
            <Text style={styles.detail}>
              Feels like {Math.round(current.apparent_temperature)}
              {symbol} · Humidity {current.relative_humidity_2m}% · Wind {Math.round(current.wind_speed_10m)} km/h
            </Text>
          </View>
        )}

        <Pressable style={saved ? styles.buttonOutline : styles.button} onPress={toggleSaved}>
          <Text style={saved ? styles.buttonOutlineText : styles.buttonText}>
            {saved ? "Remove from saved" : "Save city"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => setUnit((u) => (u === "celsius" ? "fahrenheit" : "celsius"))}
        >
          <Text style={styles.buttonText}>Switch to {unit === "celsius" ? "°F" : "°C"}</Text>
        </Pressable>

        {daily?.time.map((day, i) => (
          <View key={day} style={styles.dayRow}>
            <Text style={styles.dayName}>
              {new Date(day + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" })}
            </Text>
            <Text style={styles.dayDesc}>{describeWeather(daily.weather_code[i])}</Text>
            <Text style={styles.dayTemp}>
              {Math.round(daily.temperature_2m_max[i])}° / {Math.round(daily.temperature_2m_min[i])}°
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  topBar: { paddingHorizontal: 16, paddingBottom: 8, gap: 4 },
  back: { fontSize: 17, color: "#1f5c99", fontWeight: "600" },
  title: { fontSize: 24, fontWeight: "700", color: "#000" },
  container: { padding: 16, gap: 12 },
  gap: { marginTop: 8, gap: 8 },
  status: { color: "#555" },
  card: { padding: 16, borderRadius: 12, backgroundColor: "#eef3f9", alignItems: "center", gap: 4 },
  temp: { fontSize: 56, fontWeight: "700", color: "#000" },
  desc: { fontSize: 20, color: "#000" },
  detail: { fontSize: 14, color: "#555", textAlign: "center" },
  error: { color: "#b00020" },
  button: { backgroundColor: "#1f5c99", borderRadius: 8, paddingVertical: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
  buttonOutline: { borderWidth: 1, borderColor: "#1f5c99", borderRadius: 8, paddingVertical: 10, alignItems: "center" },
  buttonOutlineText: { color: "#1f5c99", fontWeight: "600" },
  dayRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#ccc" },
  dayName: { width: 50, fontWeight: "600", color: "#000" },
  dayDesc: { flex: 1, color: "#000" },
  dayTemp: { width: 80, textAlign: "right", color: "#000" },
});
