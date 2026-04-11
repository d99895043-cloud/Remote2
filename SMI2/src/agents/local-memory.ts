/**
 * AETHOS SOCIAL CLOUD v6.0 - Local Memory
 * Mémoire locale pour les agents avec persistance et cache
 */

interface MemoryEntry<T = any> {
  key: string;
  value: T;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  accessCount: number;
  tags: string[];
}

interface MemoryConfig {
  maxEntries: number;
  defaultTTL: number; // en millisecondes
  evictionStrategy: 'lru' | 'lfu' | 'fifo';
}

class LocalMemory {
  private store: Map<string, MemoryEntry> = new Map();
  private config: MemoryConfig;

  constructor(config: Partial<MemoryConfig> = {}) {
    this.config = {
      maxEntries: config.maxEntries || 10000,
      defaultTTL: config.defaultTTL || 3600000, // 1 heure
      evictionStrategy: config.evictionStrategy || 'lru'
    };
  }

  async set<T>(key: string, value: T, options?: { ttl?: number; tags?: string[] }): Promise<void> {
    const now = new Date();
    const existing = this.store.get(key);

    const entry: MemoryEntry<T> = {
      key,
      value,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      expiresAt: options?.ttl ? new Date(now.getTime() + options.ttl) : new Date(now.getTime() + this.config.defaultTTL),
      accessCount: existing?.accessCount || 0,
      tags: options?.tags || []
    };

    // Vérifier si on doit évicter des entrées
    if (this.store.size >= this.config.maxEntries && !existing) {
      this.evict();
    }

    this.store.set(key, entry as MemoryEntry);
  }

  async get<T>(key: string): Promise<T | undefined> {
    const entry = this.store.get(key);
    
    if (!entry) {
      return undefined;
    }

    // Vérifier l'expiration
    if (entry.expiresAt && new Date() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }

    // Mettre à jour le compteur d'accès
    entry.accessCount++;
    entry.updatedAt = new Date();

    return entry.value as T;
  }

  async delete(key: string): Promise<boolean> {
    return this.store.delete(key);
  }

  async has(key: string): Promise<boolean> {
    const entry = this.store.get(key);
    if (!entry) return false;

    if (entry.expiresAt && new Date() > entry.expiresAt) {
      this.store.delete(key);
      return false;
    }

    return true;
  }

  async getByTag(tag: string): Promise<MemoryEntry[]> {
    return Array.from(this.store.values()).filter(entry => 
      entry.tags.includes(tag) && 
      (!entry.expiresAt || new Date() <= entry.expiresAt)
    );
  }

  async clear(): Promise<void> {
    this.store.clear();
  }

  async cleanup(): Promise<number> {
    const now = new Date();
    let deleted = 0;

    for (const [key, entry] of this.store.entries()) {
      if (entry.expiresAt && now > entry.expiresAt) {
        this.store.delete(key);
        deleted++;
      }
    }

    return deleted;
  }

  private evict(): void {
    switch (this.config.evictionStrategy) {
      case 'lru':
        this.evictLRU();
        break;
      case 'lfu':
        this.evictLFU();
        break;
      case 'fifo':
        this.evictFIFO();
        break;
    }
  }

  private evictLRU(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.store.entries()) {
      if (entry.updatedAt.getTime() < oldestTime) {
        oldestTime = entry.updatedAt.getTime();
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.store.delete(oldestKey);
    }
  }

  private evictLFU(): void {
    let leastUsedKey: string | null = null;
    let leastAccess = Infinity;

    for (const [key, entry] of this.store.entries()) {
      if (entry.accessCount < leastAccess) {
        leastAccess = entry.accessCount;
        leastUsedKey = key;
      }
    }

    if (leastUsedKey) {
      this.store.delete(leastUsedKey);
    }
  }

  private evictFIFO(): void {
    // La première entrée ajoutée est supprimée
    const firstKey = this.store.keys().next().value;
    if (firstKey) {
      this.store.delete(firstKey);
    }
  }

  getStats(): { size: number; maxSize: number; strategy: string } {
    return {
      size: this.store.size,
      maxSize: this.config.maxEntries,
      strategy: this.config.evictionStrategy
    };
  }
}

export default LocalMemory;
