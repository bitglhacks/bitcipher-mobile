import * as Clipboard from 'expo-clipboard';
import * as ExpoCrypto from 'expo-crypto';
import { Platform } from 'react-native';
import { gcm } from '../../node_modules/@noble/ciphers/aes.js';
import { pbkdf2 } from '../../node_modules/@noble/hashes/pbkdf2.js';
import { sha256 } from '../../node_modules/@noble/hashes/sha2.js';

type LocalPayloadV2 = {
  v: 2;
  alg: 'aes-256-gcm';
  iv: string; // hex
  salt: string; // hex
  ct: string; // hex, includes auth tag in noble gcm output
};

const PBKDF2_ITERATIONS = Platform.OS === 'android' ? 15000 : Platform.OS === 'ios' ? 30000 : 120000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const KEY_LENGTH = 32;
const CLIPBOARD_CLEAR_TIMEOUT_MS = 30000;
const CRYPTO_PASSWORD_MIN_LENGTH = 4;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (!hex || hex.length % 2 !== 0) throw new Error('Invalid hex');
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function deriveKey(password: string, salt: Uint8Array): Uint8Array {
  return pbkdf2(sha256, new TextEncoder().encode(password), salt, {
    c: PBKDF2_ITERATIONS,
    dkLen: KEY_LENGTH,
  });
}

export async function encryptLocally(
  plaintext: string,
  password: string,
): Promise<{ success: boolean; ciphertext?: string; error?: string }> {
  if (!plaintext?.trim()) return { success: false, error: 'Text cannot be empty' };
  if (!password?.trim()) return { success: false, error: 'Password is required' };
  if (password.length < CRYPTO_PASSWORD_MIN_LENGTH) {
    return { success: false, error: `Password must be at least ${CRYPTO_PASSWORD_MIN_LENGTH} characters long` };
  }

  try {
    const salt = await ExpoCrypto.getRandomBytesAsync(SALT_LENGTH);
    const iv = await ExpoCrypto.getRandomBytesAsync(IV_LENGTH);
    const key = deriveKey(password, salt);
    const plainBytes = new TextEncoder().encode(plaintext);

    const ctBytes = gcm(key, iv).encrypt(plainBytes);

    const payload: LocalPayloadV2 = {
      v: 2,
      alg: 'aes-256-gcm',
      iv: bytesToHex(iv),
      salt: bytesToHex(salt),
      ct: bytesToHex(ctBytes),
    };

    return { success: true, ciphertext: JSON.stringify(payload) };
  } catch {
    return { success: false, error: 'Local encryption failed' };
  }
}

export async function decryptLocally(
  ciphertext: string,
  password: string,
): Promise<{ success: boolean; plaintext?: string; error?: string }> {
  if (!ciphertext?.trim()) return { success: false, error: 'Ciphertext cannot be empty' };
  if (!password?.trim()) return { success: false, error: 'Password is required' };
  if (password.length < CRYPTO_PASSWORD_MIN_LENGTH) {
    return { success: false, error: `Password must be at least ${CRYPTO_PASSWORD_MIN_LENGTH} characters long` };
  }

  try {
    const payload = JSON.parse(ciphertext) as LocalPayloadV2;
    if (payload?.v !== 2 || payload?.alg !== 'aes-256-gcm' || !payload?.iv || !payload?.salt || !payload?.ct) {
      return { success: false, error: 'Invalid ciphertext format' };
    }

    const iv = hexToBytes(payload.iv);
    const salt = hexToBytes(payload.salt);
    const ct = hexToBytes(payload.ct);

    const key = deriveKey(password, salt);
    const plainBytes = gcm(key, iv).decrypt(ct);

    return { success: true, plaintext: new TextDecoder().decode(plainBytes) };
  } catch {
    // includes auth-tag verification failure on modified ciphertext
    return { success: false, error: 'Incorrect password or corrupted ciphertext' };
  }
}

export async function copyToClipboard(text: string, _itemName: string = 'text'): Promise<boolean> {
  try {
    if (!text) return false;
    await Clipboard.setStringAsync(text);
    setTimeout(() => {
      Clipboard.setStringAsync('').catch(() => undefined);
    }, CLIPBOARD_CLEAR_TIMEOUT_MS);
    return true;
  } catch {
    return false;
  }
}

export function validateEncryptionInputs(plaintext: string, password: string): { isValid: boolean; error?: string } {
  if (!plaintext?.trim()) return { isValid: false, error: 'Text cannot be empty' };
  if (!password?.trim()) return { isValid: false, error: 'Password is required' };
  if (password.length < CRYPTO_PASSWORD_MIN_LENGTH) {
    return { isValid: false, error: `Password must be at least ${CRYPTO_PASSWORD_MIN_LENGTH} characters long` };
  }
  if (password.length > 128) return { isValid: false, error: 'Password must be less than 128 characters' };
  return { isValid: true };
}

export function validateDecryptionInputs(ciphertext: string, password: string): { isValid: boolean; error?: string } {
  if (!ciphertext?.trim()) return { isValid: false, error: 'Ciphertext cannot be empty' };
  if (!password?.trim()) return { isValid: false, error: 'Password is required' };
  if (password.length < CRYPTO_PASSWORD_MIN_LENGTH) {
    return { isValid: false, error: `Password must be at least ${CRYPTO_PASSWORD_MIN_LENGTH} characters long` };
  }
  if (password.length > 128) return { isValid: false, error: 'Password must be less than 128 characters' };

  try {
    const payload = JSON.parse(ciphertext) as Partial<LocalPayloadV2>;
    if (!payload.iv || !payload.salt || !payload.ct) return { isValid: false, error: 'Invalid ciphertext format' };
  } catch {
    return { isValid: false, error: 'Invalid ciphertext format' };
  }

  return { isValid: true };
}

export function validatePasswordLength(length: string | number): { isValid: boolean; error?: string; parsedLength?: number } {
  const lengthNum = typeof length === 'string' ? parseInt(length, 10) : length;
  if (isNaN(lengthNum)) return { isValid: false, error: 'Please enter a valid number' };
  if (lengthNum < 8) return { isValid: false, error: 'Password length must be at least 8 characters' };
  if (lengthNum > 128) return { isValid: false, error: 'Password length must be no more than 128 characters' };
  return { isValid: true, parsedLength: lengthNum };
}

export function generateLocalPassword(length: number = 16, includeSymbols: boolean = true): string {
  const baseCharset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const charset = includeSymbols ? `${baseCharset}${symbols}` : baseCharset;

  const random = ExpoCrypto.getRandomBytes(length);
  let password = '';
  for (let i = 0; i < length; i += 1) {
    password += charset[random[i] % charset.length];
  }
  return password;
}

export async function isClipboardAvailable(): Promise<boolean> {
  try {
    return await Clipboard.hasStringAsync();
  } catch {
    return false;
  }
}

export function clearSensitiveData(data: string): string {
  return ''.padStart(data.length, '0');
}

export function formatCiphertext(ciphertext: string, lineWidth: number = 64): string {
  if (!ciphertext) return '';
  const cleaned = ciphertext.replace(/\s/g, '');
  const lines: string[] = [];
  for (let i = 0; i < cleaned.length; i += lineWidth) {
    lines.push(cleaned.substring(i, i + lineWidth));
  }
  return lines.join('\n');
}

export function isLikelyCiphertext(text: string): boolean {
  if (!text) return false;
  try {
    const payload = JSON.parse(text) as Partial<LocalPayloadV2>;
    return Boolean(payload.iv && payload.salt && payload.ct);
  } catch {
    return false;
  }
}
