import config from '../config.js';

export class ResponseCache {
  constructor() {
    this.store = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) { this.misses++; return null; }
    if (Date.now() - entry.timestamp > config.cache.ttl * 1000) {
      this.store.delete(key);
      this.misses++;
      return null;
    }
    this.hits++;
    return entry.data;
  }

  set(key, data) {
    if (this.store.size >= config.cache.maxSize) {
      const oldest = this.store.keys().next().value;
      this.store.delete(oldest);
    }
    this.store.set(key, { data, timestamp: Date.now() });
  }

  stats() {
    return { size: this.store.size, hits: this.hits, misses: this.misses, hitRate: this.hits / (this.hits + this.misses || 1) };
  }

  clear() {
    this.store.clear();
    this.hits = 0;
    this.misses = 0;
  }
}

export default ResponseCache;
