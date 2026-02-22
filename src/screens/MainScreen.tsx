import { useState } from "react";
import { SafeAreaView, StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";
import Header from "../components/Header";
import TabSwitcher from "../components/TabSwitcher";
import EncryptTab from "../components/tabs/EncryptTab";
import DecryptTab from "../components/tabs/DecryptTab";
import PasswordTab from "../components/tabs/PasswordTab";

export default function MainScreen() {
  const [activeTab, setActiveTab] = useState<"encrypt" | "decrypt" | "password">("encrypt");

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Header />
        <TabSwitcher activeTab={activeTab} onTabChange={setActiveTab} />
        
        <View style={styles.card}>
          {activeTab === "encrypt" && <EncryptTab />}
          {activeTab === "decrypt" && <DecryptTab />}
          {activeTab === "password" && <PasswordTab />}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
});