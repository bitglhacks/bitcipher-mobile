import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const LAST_CIPHERTEXT_KEY = 'bitcipher_last_ciphertext';

export async function saveLastCiphertext(ciphertext: string): Promise<void> {
  if (!ciphertext) return;
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(LAST_CIPHERTEXT_KEY, ciphertext);
    return;
  }

  if (typeof SecureStore.setItemAsync === 'function') {
    await SecureStore.setItemAsync(LAST_CIPHERTEXT_KEY, ciphertext);
  }
}

export async function getLastCiphertext(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return globalThis.localStorage?.getItem(LAST_CIPHERTEXT_KEY) ?? null;
  }

  if (typeof SecureStore.getItemAsync === 'function') {
    return SecureStore.getItemAsync(LAST_CIPHERTEXT_KEY);
  }

  return null;
}

export async function clearLastCiphertext(): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(LAST_CIPHERTEXT_KEY);
    return;
  }

  if (typeof SecureStore.deleteItemAsync === 'function') {
    await SecureStore.deleteItemAsync(LAST_CIPHERTEXT_KEY);
  }
}
