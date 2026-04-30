"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.menuCache = void 0;
/**
 * Simple in-memory cache with TTL support.
 * Designed to be easily replaced with Redis or other caching systems.
 */
class MemoryCache {
    cache = new Map();
    /**
     * Set a value in the cache with a specific TTL in seconds.
     */
    set(key, data, ttlSeconds) {
        const expiry = Date.now() + ttlSeconds * 1000;
        this.cache.set(key, { data, expiry });
    }
    /**
     * Get a value from the cache. Returns null if not found or expired.
     */
    get(key) {
        const cached = this.cache.get(key);
        if (!cached)
            return null;
        if (Date.now() > cached.expiry) {
            this.cache.delete(key);
            return null;
        }
        return cached.data;
    }
    /**
     * Delete a value from the cache.
     */
    delete(key) {
        this.cache.delete(key);
    }
    /**
     * Clear all cached values.
     */
    clear() {
        this.cache.clear();
    }
}
exports.menuCache = new MemoryCache();
