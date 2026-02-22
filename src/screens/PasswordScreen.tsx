import Slider from "@react-native-community/slider";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { AppState, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import * as ScreenCapture from "expo-screen-capture";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import ActionButton from "../components/ActionButton";
import Header from "../components/Header";
import InputBox from "../components/InputBox";
import { COLORS } from "../constants/theme";
import { copyToClipboard, generateLocalPassword, validatePasswordLength } from "../services/crypto";
import { subscribeToAppRefresh, triggerAppRefresh } from "../services/appRefresh";
import { clearLastCiphertext } from "../services/secureStore";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export default function PasswordScreen() {
  const router = useRouter();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  const [length, setLength] = useState("12");
  const [sliderLength, setSliderLength] = useState(12);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const bottomPadding = useMemo(() => tabBarHeight + Math.max(16, insets.bottom), [insets.bottom, tabBarHeight]);

  useEffect(() => {
    let active = true;
    if (Platform.OS !== "web") {
      ScreenCapture.preventScreenCaptureAsync().catch(() => undefined);
    }

    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") setGeneratedPassword("");
    });

    return () => {
      sub.remove();
      if (active && Platform.OS !== "web") {
        ScreenCapture.allowScreenCaptureAsync().catch(() => undefined);
      }
      active = false;
    };
  }, []);

  const syncLengthFromInput = (text: string) => {
    setLength(text);
    if (error) setError(null);
    const parsed = parseInt(text, 10);
    if (!Number.isNaN(parsed)) {
      setSliderLength(Math.min(MAX_PASSWORD_LENGTH, Math.max(MIN_PASSWORD_LENGTH, parsed)));
    }
  };

  const handleSliderChange = (value: number) => {
    const rounded = Math.round(value);
    setSliderLength(rounded);
    setLength(String(rounded));
    if (error) setError(null);
  };

  const waitForNextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const resetScreen = () => {
    setLength("12");
    setSliderLength(12);
    setIncludeSymbols(true);
    setGeneratedPassword("");
    setError(null);
    setLoading(false);
  };

  useEffect(() => {
    const unsubscribe = subscribeToAppRefresh(resetScreen);
    return unsubscribe;
  }, []);

  const handleGenerate = async () => {
    const validation = validatePasswordLength(length);
    if (!validation.isValid || !validation.parsedLength) {
      setError(validation.error || "Invalid length");
      return;
    }

    setLoading(true);
    setError(null);
    await waitForNextFrame();
    try {
      setGeneratedPassword(generateLocalPassword(validation.parsedLength, includeSymbols));
    } catch {
      setError("Unable to generate password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await clearLastCiphertext();
    triggerAppRefresh();
    setRefreshing(false);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(generatedPassword, "password");
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboard}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        >
          <View style={styles.inner}>
            <Header />

            <View style={styles.segmented}>
              <Pressable onPress={() => router.push("/(tabs)/encrypt")} style={styles.segmentBtn}>
                <Text style={styles.segmentText}>ENCRYPT</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/(tabs)/decrypt")} style={styles.segmentBtn}>
                <Text style={styles.segmentText}>DECRYPT</Text>
              </Pressable>
              <View style={[styles.segmentBtn, styles.segmentActive]}>
                <Text style={styles.segmentActiveText}>PASSWORD</Text>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.titleRow}>
                <View style={styles.sparkleBox}>
                  <Ionicons name="sparkles" size={16} color={COLORS.primary} />
                </View>
                <Text style={styles.cardTitle}>Password Generator</Text>
              </View>

              <View style={styles.chip}>
                <Text style={styles.chipText}>8-128 CHARS</Text>
              </View>

              <Text style={styles.sectionLabel}>LENGTH ({sliderLength})</Text>
              <Slider
                minimumValue={MIN_PASSWORD_LENGTH}
                maximumValue={MAX_PASSWORD_LENGTH}
                step={1}
                value={sliderLength}
                onValueChange={handleSliderChange}
                minimumTrackTintColor={COLORS.primary}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.secondary}
              />

              <InputBox
                value={length}
                onChangeText={syncLengthFromInput}
                placeholder="Length (8-128)"
                keyboardType="numeric"
                maxLength={3}
              />

              <Pressable style={styles.symbolRow} onPress={() => setIncludeSymbols((v) => !v)}>
                <View style={[styles.checkBox, includeSymbols && styles.checkBoxActive]}>
                  {includeSymbols ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                </View>
                <Text style={styles.symbolText}>Include symbols (! @ # $ % ^ & *)</Text>
              </Pressable>

              <ActionButton title="Generate Password" onPress={handleGenerate} loading={loading} variant="success" />
              {error ? <Text style={styles.error}>{error}</Text> : null}

              <View style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  <Text style={styles.resultLabel}>GENERATED PASSWORD</Text>
                  <ActionButton
                    title={copied ? "Copied" : "Copy"}
                    onPress={handleCopy}
                    disabled={!generatedPassword}
                    variant="secondary"
                    style={styles.copyBtn}
                  />
                </View>
                <View style={styles.outputBox}>
                  <Text style={[styles.outputText, !generatedPassword && styles.outputPlaceholder]}>
                    {generatedPassword || "Your password will appear here."}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboard: { flex: 1 },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  inner: {
    width: "100%",
    maxWidth: 520,
    flexGrow: 1,
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentActive: {
    backgroundColor: "#5FA9F3",
  },
  segmentText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  segmentActiveText: {
    color: "#04101E",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  card: {
    flexGrow: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sparkleBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#0A1425",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "700",
  },
  chip: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#07101E",
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  symbolRow: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#07101E",
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBoxActive: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  symbolText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
  },
  error: {
    color: COLORS.error,
    fontSize: 13,
  },
  resultCard: {
    marginTop: "auto",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    backgroundColor: "#07101E",
    gap: 10,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  copyBtn: {
    minHeight: 36,
    paddingHorizontal: 14,
    alignSelf: "auto",
  },
  outputBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    minHeight: 110,
    justifyContent: "flex-start",
    paddingTop: 12,
    paddingHorizontal: 12,
  },
  outputText: {
    color: COLORS.text,
    fontSize: 20,
    lineHeight: 24,
    fontFamily: "monospace",
  },
  outputPlaceholder: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
});
