type RefreshListener = () => void;

const refreshListeners = new Set<RefreshListener>();

export function subscribeToAppRefresh(listener: RefreshListener): () => void {
  refreshListeners.add(listener);
  return () => {
    refreshListeners.delete(listener);
  };
}

export function triggerAppRefresh(): void {
  refreshListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore listener failures so one screen cannot break global refresh.
    }
  });
}
