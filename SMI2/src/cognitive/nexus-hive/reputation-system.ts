/**
 * Reputation System - Système de réputation darwinien du Nexus-Hive
 * Évalue et fait évoluer la réputation des entités du swarm
 */

import { Result, Success, Failure } from '../../types/global'; import { success, failure } from '../../types/global';

interface ReputationEntry {
  id: string;
  entityId: string;
  score: number; // 0-100
  history: ScoreChange[];
  traits: ReputationTraits;
  lastUpdated: number;
}

interface ScoreChange {
  delta: number;
  reason: string;
  timestamp: number;
  source: string;
}

interface ReputationTraits {
  trustworthiness: number;
  reliability: number;
  influence: number;
  collaboration: number;
  adaptability: number;
}

interface DarwinianConfig {
  evolutionThreshold: number;
  mutationRate: number;
  selectionPressure: number;
}

export class ReputationSystem {
  private entries: Map<string, ReputationEntry>;
  private config: DarwinianConfig;
  private generation: number;

  constructor(config: Partial<DarwinianConfig> = {}) {
    this.config = {
      evolutionThreshold: config.evolutionThreshold ?? 0.7,
      mutationRate: config.mutationRate ?? 0.05,
      selectionPressure: config.selectionPressure ?? 0.3
    };

    this.entries = new Map();
    this.generation = 0;
  }

  /**
   * Crée ou récupère une entrée de réputation
   */
  getOrCreate(entityId: string): ReputationEntry {
    let entry = this.entries.get(entityId);

    if (!entry) {
      entry = {
        id: `rep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        entityId,
        score: 50, // Score initial neutre
        history: [],
        traits: {
          trustworthiness: 0.5,
          reliability: 0.5,
          influence: 0.5,
          collaboration: 0.5,
          adaptability: 0.5
        },
        lastUpdated: Date.now()
      };

      this.entries.set(entityId, entry);
    }

    return { ...entry };
  }
  /**
   * Alias pour getOrCreate - utilisé par darwinian-core
   */
  getOrCreateReputation(entityId: string): ReputationEntry {
    return this.getOrCreate(entityId);
  }


  /**
   * Met à jour le score de réputation
   */
  updateScore(entityId: string, delta: number, reason: string, source: string): Result<void> {
    const entry = this.entries.get(entityId);
    
    if (!entry) {
      return failure(new Error('Entité non trouvée'));
    }

    // Appliquer le changement
    const oldScore = entry.score;
    entry.score = Math.max(0, Math.min(100, entry.score + delta));
    entry.lastUpdated = Date.now();

    // Enregistrer dans l'historique
    entry.history.push({
      delta,
      reason,
      timestamp: Date.now(),
      source
    });

    // Garder seulement les 100 derniers changements
    if (entry.history.length > 100) {
      entry.history.shift();
    }

    // Mettre à jour les traits basés sur le pattern de changements
    this.updateTraits(entry, delta);

    this.entries.set(entityId, entry);

    return success(undefined);
  }

  /**
   * Met à jour les traits de réputation
   */
  private updateTraits(entry: ReputationEntry, recentDelta: number): void {
    const recentHistory = entry.history.slice(-10);
    
    // Fiabilité : cohérence des scores
    const consistency = 1 - (recentHistory.reduce((acc, h) => acc + Math.abs(h.delta), 0) / 100);
    entry.traits.reliability = entry.traits.reliability * 0.9 + consistency * 0.1;

    // Confiance : tendance positive
    const positiveChanges = recentHistory.filter(h => h.delta > 0).length;
    entry.traits.trustworthiness = entry.traits.trustworthiness * 0.9 + (positiveChanges / 10) * 0.1;

    // Influence : amplitude des changements
    const avgAmplitude = recentHistory.reduce((acc, h) => acc + Math.abs(h.delta), 0) / recentHistory.length;
    entry.traits.influence = Math.min(1, entry.traits.influence * 0.9 + (avgAmplitude / 50) * 0.1);

    // Collaboration : fréquence des interactions
    entry.traits.collaboration = entry.traits.collaboration * 0.95 + 0.05;

    // Adaptabilité : réponse aux changements récents
    if (recentDelta !== 0) {
      entry.traits.adaptability = entry.traits.adaptability * 0.9 + 0.1;
    } else {
      entry.traits.adaptability *= 0.98;
    }
  }

  /**
   * Sélectionne les meilleures entités pour "évolution"
   */
  selectTopPerformers(limit: number = 10): ReputationEntry[] {
    return Array.from(this.entries.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(e => ({ ...e }));
  }

  /**
   * Identifie les entités à faible réputation pour élimination
   */
  selectBottomPerformers(limit: number = 10): ReputationEntry[] {
    return Array.from(this.entries.values())
      .sort((a, b) => a.score - b.score)
      .slice(0, limit)
      .map(e => ({ ...e }));
  }

  /**
   * Applique la sélection darwinienne
   */
  applyDarwinianSelection(): {
    evolved: string[];
    eliminated: string[];
    mutated: string[];
  } {
    const evolved: string[] = [];
    const eliminated: string[] = [];
    const mutated: string[] = [];

    this.entries.forEach((entry, entityId) => {
      // Évolution : entités au-dessus du seuil
      if (entry.score / 100 >= this.config.evolutionThreshold) {
        evolved.push(entityId);
        this.applyPositiveMutation(entry);
      }

      // Élimination : entités en dessous du seuil critique
      if (entry.score / 100 < this.config.selectionPressure) {
        eliminated.push(entityId);
      }

      // Mutation aléatoire
      if (Math.random() < this.config.mutationRate) {
        mutated.push(entityId);
        this.applyRandomMutation(entry);
      }
    });

    // Supprimer les entités éliminées
    eliminated.forEach(id => this.entries.delete(id));

    this.generation++;

    return { evolved, eliminated, mutated };
  }

  /**
   * Applique une mutation positive
   */
  private applyPositiveMutation(entry: ReputationEntry): void {
    const boost = 0.05;
    entry.traits.trustworthiness = Math.min(1, entry.traits.trustworthiness + boost);
    entry.traits.reliability = Math.min(1, entry.traits.reliability + boost);
    entry.traits.influence = Math.min(1, entry.traits.influence + boost);
  }

  /**
   * Applique une mutation aléatoire
   */
  private applyRandomMutation(entry: ReputationEntry): void {
    const traitKeys = Object.keys(entry.traits) as Array<keyof ReputationTraits>;
    const randomTrait = traitKeys[Math.floor(Math.random() * traitKeys.length)];
    
    const mutation = (Math.random() - 0.5) * 0.2; // -0.1 à +0.1
    entry.traits[randomTrait] = Math.max(0, Math.min(1, entry.traits[randomTrait] + mutation));
  }

  /**
   * Calcule le score de confiance composite
   */
  calculateTrustScore(entityId: string): Result<number> {
    const entry = this.entries.get(entityId);
    
    if (!entry) {
      return failure(new Error('Entité non trouvée'));
    }

    const weights = {
      trustworthiness: 0.3,
      reliability: 0.25,
      influence: 0.15,
      collaboration: 0.15,
      adaptability: 0.15
    };

    const score = 
      entry.traits.trustworthiness * weights.trustworthiness +
      entry.traits.reliability * weights.reliability +
      entry.traits.influence * weights.influence +
      entry.traits.collaboration * weights.collaboration +
      entry.traits.adaptability * weights.adaptability;

    return success(score * 100);
  }

  /**
   * Récupère l'historique complet d'une entité
   */
  getHistory(entityId: string): Result<ScoreChange[]> {
    const entry = this.entries.get(entityId);
    
    if (!entry) {
      return failure(new Error('Entité non trouvée'));
    }

    return success([...entry.history]);
  }

  /**
   * Compare deux entités
   */
  compare(entityId1: string, entityId2: string): Result<{
    winner: string;
    scoreDiff: number;
    traitComparison: Record<string, number>;
  }> {
    const entry1 = this.entries.get(entityId1);
    const entry2 = this.entries.get(entityId2);

    if (!entry1 || !entry2) {
      return failure(new Error('Une ou plusieurs entités non trouvées'));
    }

    const scoreDiff = entry1.score - entry2.score;
    const traitComparison: Record<string, number> = {};

    Object.entries(entry1.traits).forEach(([key, value]) => {
      traitComparison[key] = value - (entry2.traits as any)[key];
    });

    return success({
      winner: scoreDiff > 0 ? entityId1 : (scoreDiff < 0 ? entityId2 : 'EQUAL'),
      scoreDiff: Math.abs(scoreDiff),
      traitComparison
    });
  }

  /**
   * Statistiques du système de réputation
   */
  getStats(): {
    totalEntities: number;
    avgScore: number;
    avgGeneration: number;
    topTraits: Record<string, number>;
    distribution: {
      excellent: number; // > 80
      good: number; // 60-80
      average: number; // 40-60
      poor: number; // < 40
    };
  } {
    const entities = Array.from(this.entries.values());
    
    if (entities.length === 0) {
      return {
        totalEntities: 0,
        avgScore: 0,
        avgGeneration: this.generation,
        topTraits: {},
        distribution: { excellent: 0, good: 0, average: 0, poor: 0 }
      };
    }

    const avgScore = entities.reduce((sum, e) => sum + e.score, 0) / entities.length;
    
    const avgTraits = entities.reduce((acc, e) => {
      Object.entries(e.traits).forEach(([key, value]) => {
        acc[key] = (acc[key] || 0) + value;
      });
      return acc;
    }, {} as Record<string, number>);

    Object.keys(avgTraits).forEach(key => {
      avgTraits[key] /= entities.length;
    });

    return {
      totalEntities: entities.length,
      avgScore,
      avgGeneration: this.generation,
      topTraits: avgTraits,
      distribution: {
        excellent: entities.filter(e => e.score > 80).length,
        good: entities.filter(e => e.score > 60 && e.score <= 80).length,
        average: entities.filter(e => e.score > 40 && e.score <= 60).length,
        poor: entities.filter(e => e.score <= 40).length
      }
    };
  }

  /**
   * Réinitialise le système
   */
  reset(): void {
    this.entries.clear();
    this.generation = 0;
  }
}

export default ReputationSystem;

// Export de l'interface AgentReputation pour darwinian-core
export interface AgentReputation {
  entityId: string;
  score: number;
  traits: ReputationTraits;
  generation: number;
}
