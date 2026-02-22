import { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { colors } from "../../constants/theme";
import InputBox from "../InputBox";
import ActionButton from "../ActionButton";
import ResultBox from "../ResultBox";
import { copyToClipboard, decryptLocally } from "../../services/crypto";

export default function DecryptTab() {
  const [ciphertext, setCiphertext] = useState("");
  const [password, setPassword] = useState("");
  const [plaintext, setPlaintext] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDecrypt = async () => {
    if (!ciphertext.trim()) {
      Alert.alert("Error", "Please enter ciphertext");
      return;
    }
    if (!password.trim()) {
      Alert.alert("Error", "Please enter password");
      return;
    }

    setLoading(true);
    try {
      const result = await decryptLocally(ciphertext, password);
      if (result.success) {
        setPlaintext(result.plaintext || "");
        Alert.alert("Success", "Text decrypted successfully!");
      } else {
        Alert.alert("Error", result.error || "Decryption failed");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Decryption failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (plaintext) {
      await copyToClipboard(plaintext, "decrypted text");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔓 Decrypt</Text>
        <Text style={styles.subtitle}>Recover your messages</Text>
      </View>

      <InputBox
        value={ciphertext}
        onChangeText={setCiphertext}
        placeholder="Enter ciphertext"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <InputBox
        value={password}
        onChangeText={setPassword}
        placeholder="Enter password"
        secureTextEntry
      />

      <ActionButton
        title={loading ? "Decrypting..." : "Decrypt"}
        onPress={handleDecrypt}
        disabled={loading}
      />

      {plaintext ? (
        <View>
          <ResultBox label="Plaintext" value={plaintext} />
          <ActionButton title="Copy" onPress={handleCopy} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
  },
});
