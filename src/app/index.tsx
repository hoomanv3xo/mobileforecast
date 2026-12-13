import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { placeLabel, searchCities, type Place } from "../lib/weather";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Type a city and tap Search");

  async function handleSearch() {
    console.log("handleSearch pressed, query =", query);
    if (!query.trim()) {
      setStatus("Type a city first");
      return;
    }
    setLoading(true);
    setError("");
    setStatus("Searching for " + query.trim() + "...");
    try {
      const found = await searchCities(query);
      console.log("search finished, results:", found.length);
      setResults(found);
      setStatus(found.length + " result(s) for " + query.trim());
      if (found.length === 0) setError("City not found");
    } catch (err) {
      console.log("search failed:", err);
      setResults([]);
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("Search failed");
    } finally {
      setLoading(false);
    }
  }

  function openForecast(p: Place) {
    console.log("opening forecast for", placeLabel(p), p.lat, p.lon);
    router.push({
      pathname: "/forecast",
      params: { name: placeLabel(p), lat: String(p.lat), lon: String(p.lon) },
    });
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

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <FlatList
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        data={results}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => openForecast(item)}>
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
});
