import { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { colors } from "../../constants/theme";
import InputBox from "../InputBox";
import ActionButton from "../ActionButton";
import ResultBox from "../ResultBox";
import { copyToClipboard, encryptLocally } from "../../services/crypto";

export default function EncryptTab() {
  const [plaintext, setPlaintext] = useState("");
  const [password, setPassword] = useState("");
  const [ciphertext, setCiphertext] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEncrypt = async () => {
    if (!plaintext.trim()) {
      Alert.alert("Error", "Please enter text to encrypt");
      return;
    }
    if (!password.trim()) {
      Alert.alert("Error", "Please enter a password");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const result = await encryptLocally(plaintext, password);
      if (result.success) {
        setCiphertext(result.ciphertext || "");
        Alert.alert("Success", "Text encrypted successfully!");
      } else {
        Alert.alert("Error", result.error || "Encryption failed");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Encryption failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (ciphertext) {
      await copyToClipboard(ciphertext, "ciphertext");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔒 Encrypt</Text>
        <Text style={styles.subtitle}>Secure your messages</Text>
      </View>

      <InputBox
        value={plaintext}
        onChangeText={setPlaintext}
        placeholder="Enter text to encrypt"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <InputBox
        value={password}
        onChangeText={setPassword}
        placeholder="Enter password (min 8 characters)"
        secureTextEntry
      />

      <ActionButton
        title={loading ? "Encrypting..." : "Encrypt"}
        onPress={handleEncrypt}
        disabled={loading}
      />

      {ciphertext ? (
        <View>
          <ResultBox label="Ciphertext" value={ciphertext} />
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
