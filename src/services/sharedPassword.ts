type PasswordListener = (password: string) => void;

let sharedCryptoPassword = "";
const listeners = new Set<PasswordListener>();

export function getSharedCryptoPassword(): string {
  return sharedCryptoPassword;
}

export function setSharedCryptoPassword(password: string): void {
  sharedCryptoPassword = password;
  listeners.forEach((listener) => {
    try {
      listener(password);
    } catch {
      // Keep notifying remaining listeners.
    }
  });
}

export function subscribeToSharedCryptoPassword(listener: PasswordListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
