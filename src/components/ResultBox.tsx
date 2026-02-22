import { StyleSheet, Text, View } from "react-native";
import { colors, radius } from "../constants/theme";

interface ResultBoxProps {
  label?: string;
  title?: string;
  value: string;
  multiline?: boolean;
}

export default function ResultBox({ label, title, value, multiline = true }: ResultBoxProps) {
  const hasValue = Boolean(value);

  return (
    <View style={styles.box}>
      <Text style={styles.label}>{title || label || "Result"}</Text>
      <Text numberOfLines={multiline ? undefined : 1} style={[styles.value, !hasValue && styles.placeholder]}>
        {hasValue ? value : "Output appears here"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.card,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginTop: 14,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 6,
  },
  value: {
    color: colors.text,
    fontFamily: "monospace",
    lineHeight: 21,
  },
  placeholder: {
    color: colors.textSecondary,
  },
});
