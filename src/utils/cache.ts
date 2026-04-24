/**
 * Simple in-memory cache with TTL support.
 * Designed to be easily replaced with Redis or other caching systems.
 */
class MemoryCache {
  private cache = new Map<string, { data: any; expiry: number }>();

  /**
   * Set a value in the cache with a specific TTL in seconds.
   */
  set(key: string, data: any, ttlSeconds: number) {
    const expiry = Date.now() + ttlSeconds * 1000;
    this.cache.set(key, { data, expiry });
  }

  /**
   * Get a value from the cache. Returns null if not found or expired.
   */
  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() > cached.expiry) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  /**
   * Delete a value from the cache.
   */
  delete(key: string) {
    this.cache.delete(key);
  }

  /**
   * Clear all cached values.
   */
  clear() {
    this.cache.clear();
  }
}

export const menuCache = new MemoryCache();
