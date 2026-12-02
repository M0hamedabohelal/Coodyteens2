/**
 * Safe local storage wrapper with in-memory fallback.
 */
class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
}

const memoryFallback = new MemoryStorage();

function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const hasStorage = typeof window !== 'undefined' && isLocalStorageAvailable();

export const storage = {
  get<T = unknown>(key: string, fallback: T): T {
    try {
      const raw = hasStorage ? window.localStorage.getItem(key) : memoryFallback.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  set<T = unknown>(key: string, value: T): void {
    try {
      const raw = JSON.stringify(value);
      if (hasStorage) {
        window.localStorage.setItem(key, raw);
      } else {
        memoryFallback.setItem(key, raw);
      }
    } catch {
      // Ignore quota or serialization errors
    }
  },

  remove(key: string): void {
    try {
      if (hasStorage) {
        window.localStorage.removeItem(key);
      } else {
        memoryFallback.removeItem(key);
      }
    } catch {
      // Ignore
    }
  },

  clear(): void {
    try {
      if (hasStorage) {
        window.localStorage.clear();
      } else {
        memoryFallback.clear();
      }
    } catch {
      // Ignore
    }
  },
};

export default storage;
