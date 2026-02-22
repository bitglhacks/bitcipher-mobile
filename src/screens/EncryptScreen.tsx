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
import { copyToClipboard, encryptLocally, validateEncryptionInputs } from "../services/crypto";
import { subscribeToAppRefresh, triggerAppRefresh } from "../services/appRefresh";
import {
  getSharedCryptoPassword,
  setSharedCryptoPassword,
  subscribeToSharedCryptoPassword,
} from "../services/sharedPassword";
import { clearLastCiphertext } from "../services/secureStore";

export default function EncryptScreen() {
  const router = useRouter();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  const [plaintext, setPlaintext] = useState("");
  const [password, setPassword] = useState(getSharedCryptoPassword());
  const [ciphertext, setCiphertext] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const bottomPadding = useMemo(() => tabBarHeight + Math.max(16, insets.bottom), [insets.bottom, tabBarHeight]);

  useEffect(() => {
    let active = true;
    if (Platform.OS !== "web") ScreenCapture.preventScreenCaptureAsync().catch(() => undefined);

    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        setPlaintext("");
        setPassword("");
      }
    });

    return () => {
      sub.remove();
      if (active && Platform.OS !== "web") ScreenCapture.allowScreenCaptureAsync().catch(() => undefined);
      active = false;
    };
  }, []);

  const waitForNextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const resetScreen = () => {
    setPlaintext("");
    setPassword("");
    setSharedCryptoPassword("");
    setCiphertext("");
    setError(null);
    setLoading(false);
  };

  useEffect(() => {
    const unsubscribe = subscribeToAppRefresh(resetScreen);
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToSharedCryptoPassword((nextPassword) => {
      setPassword(nextPassword);
    });
    return unsubscribe;
  }, []);

  const handleEncrypt = async () => {
    const validation = validateEncryptionInputs(plaintext, password);
    if (!validation.isValid) {
      setError(validation.error || "Invalid input");
      return;
    }

    setLoading(true);
    setError(null);
    await waitForNextFrame();

    try {
      const result = await encryptLocally(plaintext, password);
      if (!result.success) {
        setError("Encryption failed. Verify your inputs and try again.");
        return;
      }

      const nextCipher = result.ciphertext || "";
      setCiphertext(nextCipher);
      setPlaintext("");
    } catch {
      setError("Encryption failed. Please try again.");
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
    const ok = await copyToClipboard(ciphertext, "ciphertext");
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
              <View style={[styles.segmentBtn, styles.segmentActive]}>
                <Text style={styles.segmentActiveText}>ENCRYPT</Text>
              </View>
              <Pressable onPress={() => router.push("/(tabs)/decrypt")} style={styles.segmentBtn}>
                <Text style={styles.segmentText}>DECRYPT</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/(tabs)/password")} style={styles.segmentBtn}>
                <Text style={styles.segmentText}>PASSWORD</Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <View style={styles.titleRow}>
                <View style={styles.iconBox}>
                  <Ionicons name="lock-closed-outline" size={16} color={COLORS.primary} />
                </View>
                <Text style={styles.cardTitle}>Encrypt Text</Text>
              </View>

              <Text style={styles.sectionLabel}>PLAIN TEXT</Text>
              <InputBox
                value={plaintext}
                onChangeText={(text) => {
                  setPlaintext(text);
                  if (error) setError(null);
                }}
                placeholder="Type or paste text to encrypt..."
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />

              <Text style={styles.sectionLabel}>PASSWORD</Text>
              <InputBox
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setSharedCryptoPassword(text);
                  if (error) setError(null);
                }}
                placeholder="Enter password"
                secureTextEntry
                maxLength={128}
              />

              <ActionButton
                title="Encrypt"
                onPress={handleEncrypt}
                loading={loading}
                loadingText="Encrypting..."
                variant="success"
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}

              <View style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  <Text style={styles.resultLabel}>ENCRYPTED TEXT</Text>
                  <ActionButton
                    title={copied ? "Copied" : "Copy"}
                    onPress={handleCopy}
                    disabled={!ciphertext}
                    variant="secondary"
                    style={styles.copyBtn}
                  />
                </View>
                <View style={styles.outputBox}>
                  <Text style={[styles.outputText, !ciphertext && styles.outputPlaceholder]}>
                    {ciphertext || "Encrypted text will appear here."}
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
  container: { flex: 1, backgroundColor: COLORS.background },
  keyboard: { flex: 1 },
  content: { flexGrow: 1, alignItems: "center", paddingHorizontal: 16, paddingTop: 8 },
  inner: { width: "100%", maxWidth: 520, flexGrow: 1 },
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
  segmentBtn: { flex: 1, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  segmentActive: { backgroundColor: "#5FA9F3" },
  segmentText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: "600", letterSpacing: 0.6 },
  segmentActiveText: { color: "#04101E", fontSize: 12, fontWeight: "700", letterSpacing: 0.6 },
  card: {
    flexGrow: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#0A1425",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { color: COLORS.text, fontSize: 30, fontWeight: "700" },
  sectionLabel: { color: COLORS.textSecondary, fontSize: 12, fontWeight: "700", letterSpacing: 0.8 },
  error: { color: COLORS.error, fontSize: 13 },
  resultCard: {
    marginTop: "auto",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    backgroundColor: "#07101E",
    gap: 10,
  },
  resultHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  resultLabel: { color: COLORS.textSecondary, fontSize: 12 },
  copyBtn: { minHeight: 36, paddingHorizontal: 14, alignSelf: "auto" },
  outputBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    minHeight: 110,
    justifyContent: "flex-start",
    paddingTop: 12,
    paddingHorizontal: 12,
  },
  outputText: { color: COLORS.text, fontSize: 20, lineHeight: 24, fontFamily: "monospace" },
  outputPlaceholder: { color: COLORS.textSecondary, fontSize: 16 },
});
