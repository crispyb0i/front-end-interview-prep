import type { Suggestion } from './api'

type CacheEntry = {
  results: Suggestion[]
  timestamp: number
}

/**
 * Simple LRU cache for autocomplete queries.
 * Evicts oldest entries when max size is reached.
 */
export class QueryCache {
  private cache = new Map<string, CacheEntry>()
  private readonly maxSize: number

  constructor(maxSize = 50) {
    this.maxSize = maxSize
  }

  get(query: string): Suggestion[] | null {
    const entry = this.cache.get(query)
    if (!entry) return null

    // Move to end (LRU: most recently used)
    this.cache.delete(query)
    this.cache.set(query, entry)

    return entry.results
  }

  set(query: string, results: Suggestion[]): void {
    // Evict oldest if at capacity
    if (this.cache.size >= this.maxSize && !this.cache.has(query)) {
      const firstKey = this.cache.keys().next().value
      if (firstKey) {
        this.cache.delete(firstKey)
      }
    }

    this.cache.set(query, {
      results,
      timestamp: Date.now(),
    })
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }
}

