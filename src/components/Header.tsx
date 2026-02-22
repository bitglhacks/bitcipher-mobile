import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

interface HeaderProps {
  onSettingsPress?: () => void;
}

export default function Header({ onSettingsPress }: HeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.iconPlaceholder}>
          <Ionicons name="shield-checkmark-outline" size={16} color="#22D3EE" />
        </View>
        <Text style={styles.title}>BitCipher</Text>
      </View>
      {onSettingsPress ? (
        <Pressable onPress={onSettingsPress} style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={18} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 54,
    paddingHorizontal: 6,
    marginBottom: 16,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconPlaceholder: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  title: {
    color: "#D1D5DB",
    fontSize: 22,
    fontWeight: "700",
  },
  settingsButton: {
    height: 32,
    width: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
