import { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { colors } from "../../constants/theme";
import InputBox from "../InputBox";
import ActionButton from "../ActionButton";
import ResultBox from "../ResultBox";
import { generateStrongPassword } from "../../services/api";
import { copyToClipboard, generateLocalPassword } from "../../services/crypto";

export default function PasswordTab() {
  const [length, setLength] = useState("16");
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [useApi, setUseApi] = useState(true);

  const handleGenerate = async () => {
    const lengthNum = parseInt(length);
    if (isNaN(lengthNum) || lengthNum < 8 || lengthNum > 128) {
      Alert.alert("Error", "Length must be between 8 and 128");
      return;
    }

    setLoading(true);
    try {
      let result;
      if (useApi) {
        result = await generateStrongPassword(lengthNum);
      } else {
        result = {
          password: generateLocalPassword(lengthNum),
          success: true
        };
      }

      if (result.success) {
        setGeneratedPassword(result.password);
        Alert.alert("Success", `Generated ${lengthNum}-character password`);
      } else {
        Alert.alert("Error", result.error || "Password generation failed");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Password generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (generatedPassword) {
      await copyToClipboard(generatedPassword, "password");
    }
  };

  const toggleMethod = () => {
    setUseApi(!useApi);
    setGeneratedPassword("");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔑 Password</Text>
        <Text style={styles.subtitle}>Generate strong passwords</Text>
      </View>

      <InputBox
        value={length}
        onChangeText={setLength}
        placeholder="Password length (8-128)"
        keyboardType="numeric"
      />

      <ActionButton
        title={useApi ? "API Method" : "Local Method"}
        onPress={toggleMethod}
      />

      <ActionButton
        title={loading ? "Generating..." : "Generate"}
        onPress={handleGenerate}
        disabled={loading}
      />

      {generatedPassword ? (
        <View>
          <ResultBox label={`Password (${length} chars)`} value={generatedPassword} />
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