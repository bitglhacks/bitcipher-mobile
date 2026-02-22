import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 68 + insets.bottom,
            paddingBottom: Math.max(8, insets.bottom),
          },
        ],
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIconStyle: styles.tabIcon,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen 
        name="encrypt"
        options={{
          title: 'Encrypt',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "lock-closed" : "lock-closed-outline"} 
              size={SIZES.iconSize} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen 
        name="decrypt"
        options={{
          title: 'Decrypt',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "lock-open" : "lock-open-outline"} 
              size={SIZES.iconSize} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen 
        name="password"
        options={{
          title: 'Password',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "key" : "key-outline"} 
              size={SIZES.iconSize} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.card,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    marginTop: 2,
    marginBottom: 0,
  },
  tabItem: {
    paddingVertical: 4,
  },
  tabIcon: {
    marginTop: 1,
  },
});
