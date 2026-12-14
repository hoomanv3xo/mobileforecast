import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { placeLabel, searchCities, type Place } from "../lib/weather";
import { loadSavedCities, removeCity, type SavedCity } from "../lib/savedCities";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [saved, setSaved] = useState<SavedCity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Type a city and tap Search");

  // Reload the saved list every time this screen comes into view
  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadSavedCities().then((list) => {
        if (active) setSaved(list);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  async function handleSearch() {
    if (!query.trim()) {
      setStatus("Type a city first");
      return;
    }
    setLoading(true);
    setError("");
    setStatus("Searching for " + query.trim() + "...");
    try {
      const found = await searchCities(query);
      setResults(found);
      setStatus(found.length + " result(s) for " + query.trim());
      if (found.length === 0) setError("City not found");
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("Search failed");
    } finally {
      setLoading(false);
    }
  }

  function openForecast(name: string, lat: number, lon: number) {
    router.push({
      pathname: "/forecast",
      params: { name, lat: String(lat), lon: String(lon) },
    });
  }

  async function handleRemove(key: string) {
    setSaved(await removeCity(key));
  }

  const header = (
    <View>
      <Text style={styles.title}>Pocket Forecast</Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          placeholder="Search for a city"
          placeholderTextColor="#888"
          returnKeyType="search"
          autoCorrect={false}
        />
        <Pressable style={styles.button} onPress={handleSearch}>
          <Text style={styles.buttonText}>Search</Text>
        </Pressable>
      </View>
      <Text style={styles.status}>{status}</Text>
      {loading && <ActivityIndicator style={styles.gap} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );

  const savedSection = (
    <View style={styles.savedSection}>
      <Text style={styles.sectionTitle}>Saved cities</Text>
      {saved.length === 0 ? (
        <Text style={styles.empty}>No saved cities yet. Open a forecast and tap Save city.</Text>
      ) : (
        saved.map((c) => (
          <View key={c.key} style={styles.savedRow}>
            <Pressable style={styles.savedMain} onPress={() => openForecast(c.name, c.lat, c.lon)}>
              <Text style={styles.itemText}>{c.name}</Text>
            </Pressable>
            <Pressable onPress={() => handleRemove(c.key)} hitSlop={10}>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        ))
      )}
    </View>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <FlatList
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        data={results}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={header}
        ListFooterComponent={savedSection}
        renderItem={({ item }) => (
          <Pressable
            style={styles.item}
            onPress={() => openForecast(placeLabel(item), item.lat, item.lon)}
          >
            <Text style={styles.itemText}>{placeLabel(item)}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  title: { fontSize: 28, fontWeight: "700", color: "#000", marginBottom: 12 },
  row: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: "#000",
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#1f5c99",
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  gap: { marginTop: 16 },
  status: { marginTop: 12, color: "#555" },
  error: { color: "#b00020", marginTop: 12 },
  item: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#ccc",
  },
  itemText: { fontSize: 16, color: "#000" },
  savedSection: { marginTop: 28 },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: "#000", marginBottom: 6 },
  empty: { color: "#555", paddingVertical: 8 },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#ccc",
  },
  savedMain: { flex: 1, paddingRight: 12 },
  remove: { color: "#b00020", fontWeight: "600" },
});
