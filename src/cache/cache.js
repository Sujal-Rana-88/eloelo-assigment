// Basic in-memory cache with TTL eviction.
const DEFAULT_TTL = 1000 * 60 * 5; // 5 minutes

class CacheStore {
  constructor() {
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiry && entry.expiry < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, ttl = DEFAULT_TTL) {
    const expiry = Date.now() + ttl;
    this.store.set(key, { value, expiry });
    return value;
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  clear(key) {
    if (typeof key === "string") {
      this.store.delete(key);
      return;
    }
    this.store.clear();
  }
}

export const appCache = new CacheStore();
export { DEFAULT_TTL };
