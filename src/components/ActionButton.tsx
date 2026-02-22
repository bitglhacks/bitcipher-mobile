import { ActivityIndicator, StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { COLORS, radius } from "../constants/theme";
import { Ionicons } from "@expo/vector-icons";

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger";
  style?: StyleProp<ViewStyle>;
}

const variantStyles = {
  primary: { backgroundColor: COLORS.primary, textColor: "#062B33" },
  secondary: { backgroundColor: COLORS.secondary, textColor: "#032030" },
  success: { backgroundColor: COLORS.success, textColor: "#03210D" },
  warning: { backgroundColor: COLORS.warning, textColor: "#271705" },
  danger: { backgroundColor: COLORS.danger, textColor: "#2C0808" },
};

export default function ActionButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  loadingText,
  variant = "primary",
  style,
}: ActionButtonProps) {
  const activeVariant = variantStyles[variant];

  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: activeVariant.backgroundColor }, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      {loading ? (
        loadingText ? (
          <View style={styles.loadingRow}>
            <Ionicons name="sync" size={16} color={COLORS.success} />
            <Text style={[styles.text, { color: activeVariant.textColor }]}>{loadingText}</Text>
          </View>
        ) : (
          <ActivityIndicator color={activeVariant.textColor} />
        )
      ) : (
        <Text style={[styles.text, { color: activeVariant.textColor }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radius,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontWeight: "600",
    fontSize: 15,
  },
  disabled: {
    opacity: 0.55,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
