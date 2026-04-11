/**
 * Collective Memory - Mémoire collective du Nexus-Hive
 * Stocke et synchronise les connaissances partagées
 */

import { Result, Success, Failure } from '../../types/global'; import { success, failure } from '../../types/global';

interface MemoryEntry {
  id: string;
  content: unknown;
  source: string;
  confidence: number;
  timestamp: number;
  accessCount: number;
  tags: string[];
}

interface MemoryConfig {
  maxEntries: number;
  minConfidence: number;
  retentionDays: number;
}

export class CollectiveMemory {
  private entries: Map<string, MemoryEntry>;
  private config: MemoryConfig;
  private indexByTag: Map<string, Set<string>>;
  private indexBySource: Map<string, Set<string>>;

  constructor(config: Partial<MemoryConfig> = {}) {
    this.config = {
      maxEntries: config.maxEntries ?? 10000,
      minConfidence: config.minConfidence ?? 0.6,
      retentionDays: config.retentionDays ?? 90
    };

    this.entries = new Map();
    this.indexByTag = new Map();
    this.indexBySource = new Map();
  }

  /**
   * Ajoute une nouvelle entrée en mémoire
   */
  add(entry: Omit<MemoryEntry, 'id' | 'timestamp' | 'accessCount'>): Result<MemoryEntry> {
    if (entry.confidence < this.config.minConfidence) {
      return failure(new Error(`Confidence trop faible: ${entry.confidence}`));
    }

    // Vérifier la capacité
    if (this.entries.size >= this.config.maxEntries) {
      this.pruneOldest();
    }

    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const memoryEntry: MemoryEntry = {
      ...entry,
      id,
      timestamp: Date.now(),
      accessCount: 0
    };

    this.entries.set(id, memoryEntry);

    // Indexer par tags
    entry.tags.forEach(tag => {
      if (!this.indexByTag.has(tag)) {
        this.indexByTag.set(tag, new Set());
      }
      this.indexByTag.get(tag)!.add(id);
    });

    // Indexer par source
    if (!this.indexBySource.has(entry.source)) {
      this.indexBySource.set(entry.source, new Set());
    }
    this.indexBySource.get(entry.source)!.add(id);

    return success(memoryEntry);
  }

  /**
   * Récupère une entrée par son ID
   */
  get(id: string): Result<MemoryEntry> {
    const entry = this.entries.get(id);
    
    if (!entry) {
      return failure(new Error('Entrée non trouvée'));
    }

    entry.accessCount++;
    return success({ ...entry });
  }

  /**
   * Recherche par tags
   */
  findByTags(tags: string[], requireAll: boolean = false): MemoryEntry[] {
    const matchingIds = requireAll
      ? this.intersectSets(tags.map(t => this.indexByTag.get(t) || new Set()))
      : this.unionSets(tags.map(t => this.indexByTag.get(t) || new Set()));

    return Array.from(matchingIds)
      .map(id => this.entries.get(id))
      .filter((e): e is MemoryEntry => e !== undefined)
      .sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Recherche par source
   */
  findBySource(source: string): MemoryEntry[] {
    const ids = this.indexBySource.get(source) || new Set();
    return Array.from(ids)
      .map(id => this.entries.get(id))
      .filter((e): e is MemoryEntry => e !== undefined);
  }

  /**
   * Recherche par contenu (texte)
   */
  search(query: string, limit: number = 20): MemoryEntry[] {
    const queryLower = query.toLowerCase();
    const results: Array<{ entry: MemoryEntry; score: number }> = [];

    this.entries.forEach(entry => {
      const contentStr = JSON.stringify(entry.content).toLowerCase();
      const tagsStr = entry.tags.join(' ').toLowerCase();
      
      let score = 0;
      if (contentStr.includes(queryLower)) score += 2;
      if (tagsStr.includes(queryLower)) score += 1;
      
      // Bonus pour la confidence et l'accès fréquent
      score += entry.confidence * 0.5;
      score += Math.log(entry.accessCount + 1) * 0.3;

      if (score > 0) {
        results.push({ entry, score });
      }
    });

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(r => r.entry);
  }

  /**
   * Met à jour la confidence d'une entrée
   */
  updateConfidence(id: string, delta: number): Result<void> {
    const entry = this.entries.get(id);
    
    if (!entry) {
      return failure(new Error('Entrée non trouvée'));
    }

    entry.confidence = Math.max(0, Math.min(1, entry.confidence + delta));

    if (entry.confidence < this.config.minConfidence) {
      this.entries.delete(id);
      this.removeFromIndexes(id);
    }

    return success(undefined);
  }

  /**
   * Supprime les entrées les plus anciennes
   */
  private pruneOldest(): void {
    const sortedEntries = Array.from(this.entries.entries())
      .sort(([, a], [, b]) => a.timestamp - b.timestamp);

    const toRemove = Math.floor(this.config.maxEntries * 0.1);
    
    for (let i = 0; i < toRemove && i < sortedEntries.length; i++) {
      const [id] = sortedEntries[i];
      this.entries.delete(id);
      this.removeFromIndexes(id);
    }
  }

  /**
   * Retire une entrée des index
   */
  private removeFromIndexes(id: string): void {
    this.indexByTag.forEach(set => set.delete(id));
    this.indexBySource.forEach(set => set.delete(id));
  }

  /**
   * Intersection de plusieurs sets
   */
  private intersectSets(sets: Iterable<Set<string>>): Set<string> {
    const result = new Set<string>();
    const arrays = Array.from(sets).map(s => Array.from(s));
    
    if (arrays.length === 0) return result;
    
    const first = arrays[0];
    for (const item of first) {
      if (arrays.every(arr => arr.includes(item))) {
        result.add(item);
      }
    }
    
    return result;
  }

  /**
   * Union de plusieurs sets
   */
  private unionSets(sets: Iterable<Set<string>>): Set<string> {
    const result = new Set<string>();
    for (const set of sets) {
      set.forEach(item => result.add(item));
    }
    return result;
  }

  /**
   * Nettoie les entrées expirées
   */
  cleanupExpired(): number {
    const now = Date.now();
    const maxAge = this.config.retentionDays * 24 * 60 * 60 * 1000;
    let removed = 0;

    this.entries.forEach((entry, id) => {
      if (now - entry.timestamp > maxAge) {
        this.entries.delete(id);
        this.removeFromIndexes(id);
        removed++;
      }
    });

    return removed;
  }

  /**
   * Récupère les statistiques de la mémoire
   */
  getStats(): {
    totalEntries: number;
    avgConfidence: number;
    avgAccessCount: number;
    uniqueSources: number;
    uniqueTags: number;
    oldestEntry: number;
    newestEntry: number;
  } {
    const entries = Array.from(this.entries.values());
    
    if (entries.length === 0) {
      return {
        totalEntries: 0,
        avgConfidence: 0,
        avgAccessCount: 0,
        uniqueSources: 0,
        uniqueTags: 0,
        oldestEntry: 0,
        newestEntry: 0
      };
    }

    return {
      totalEntries: entries.length,
      avgConfidence: entries.reduce((sum, e) => sum + e.confidence, 0) / entries.length,
      avgAccessCount: entries.reduce((sum, e) => sum + e.accessCount, 0) / entries.length,
      uniqueSources: this.indexBySource.size,
      uniqueTags: this.indexByTag.size,
      oldestEntry: Math.min(...entries.map(e => e.timestamp)),
      newestEntry: Math.max(...entries.map(e => e.timestamp))
    };
  }

  /**
   * Exporte la mémoire au format JSON
   */
  export(): MemoryEntry[] {
    return Array.from(this.entries.values());
  }

  /**
   * Importe des entrées depuis un tableau
   */
  import(entries: MemoryEntry[]): Result<number> {
    let imported = 0;
    
    entries.forEach(entry => {
      if (entry.confidence >= this.config.minConfidence) {
        this.entries.set(entry.id, entry);
        
        entry.tags.forEach(tag => {
          if (!this.indexByTag.has(tag)) {
            this.indexByTag.set(tag, new Set());
          }
          this.indexByTag.get(tag)!.add(entry.id);
        });

        if (!this.indexBySource.has(entry.source)) {
          this.indexBySource.set(entry.source, new Set());
        }
        this.indexBySource.get(entry.source)!.add(entry.id);

        imported++;
      }
    });

    return success(imported);
  }
}

export default CollectiveMemory;
