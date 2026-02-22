import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../src/constants/theme';

export default function TestScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>BitCipher Mobile</Text>
      <Text style={styles.subtitle}>Test Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    color: COLORS.text,
    fontSize: 16,
  },
});