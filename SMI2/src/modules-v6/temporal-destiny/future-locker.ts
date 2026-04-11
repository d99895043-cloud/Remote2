/**
 * FutureLocker - Verrouillage de futurs probables
 * Simule et sélectionne les meilleurs futurs possibles
 * 
 * @module modules-v6/temporal-destiny
 */

import { EventEmitter } from 'events';

export interface FutureTimeline {
  id: string;
  name: string;
  probability: number;
  outcomes: Outcome[];
  locked: boolean;
  createdAt: number;
}

export interface Outcome {
  domain: string;
  impact: number; // -1 à 1
  confidence: number;
  description: string;
}

export interface SimulationParams {
  timeHorizon: number; // en jours
  variables: Record<string, any>;
  constraints?: string[];
}

export class FutureLocker extends EventEmitter {
  private timelines: Map<string, FutureTimeline>;
  private activeSimulation: boolean;
  private defaultDomains: string[];

  constructor() {
    super();
    this.timelines = new Map();
    this.activeSimulation = false;
    this.defaultDomains = ['social', 'economic', 'technological', 'personal'];
  }

  /**
   * Simule des futurs probables
   */
  async simulateFutures(params: SimulationParams): Promise<FutureTimeline[]> {
    if (this.activeSimulation) {
      throw new Error('Simulation déjà en cours');
    }

    this.activeSimulation = true;
    console.log('[FutureLocker] Démarrage simulation...');

    const timelines: FutureTimeline[] = [];
    const numTimelines = 5;

    for (let i = 0; i < numTimelines; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));

      const timeline: FutureTimeline = {
        id: `timeline_${Date.now()}_${i}`,
        name: `Futur ${i + 1}`,
        probability: this.calculateProbability(i, numTimelines),
        outcomes: this.generateOutcomes(params),
        locked: false,
        createdAt: Date.now()
      };

      timelines.push(timeline);
      this.timelines.set(timeline.id, timeline);

      this.emit('timeline:generated', { timelineId: timeline.id });
    }

    this.activeSimulation = false;
    this.emit('simulation:complete', { count: timelines.length });
    console.log(`[FutureLocker] Simulation terminée: ${timelines.length} futurs générés`);

    return timelines;
  }

  /**
   * Calcule la probabilité d'un timeline
   */
  private calculateProbability(index: number, total: number): number {
    // Distribution normale simulée
    const center = total / 2;
    const distance = Math.abs(index - center);
    const maxDistance = center;
    
    return 0.9 - (distance / maxDistance) * 0.6;
  }

  /**
   * Génère des outcomes pour un futur
   */
  private generateOutcomes(params: SimulationParams): Outcome[] {
    const outcomes: Outcome[] = [];

    for (const domain of this.defaultDomains) {
      const impact = (Math.random() - 0.5) * 2; // -1 à 1
      const confidence = 0.6 + Math.random() * 0.35;

      outcomes.push({
        domain,
        impact: parseFloat(impact.toFixed(2)),
        confidence: parseFloat(confidence.toFixed(2)),
        description: this.generateOutcomeDescription(domain, impact)
      });
    }

    return outcomes;
  }

  /**
   * Génère une description d'outcome
   */
  private generateOutcomeDescription(domain: string, impact: number): string {
    const descriptions: Record<string, { positive: string[]; negative: string[] }> = {
      social: {
        positive: ['Expansion significative du réseau', 'Engagement communautaire accru'],
        negative: ['Isolement relatif', 'Tensions sociales modérées']
      },
      economic: {
        positive: ['Croissance des revenus', 'Opportunités économiques émergentes'],
        negative: ['Pression financière temporaire', 'Ressources limitées']
      },
      technological: {
        positive: ['Adoption technologique accélérée', 'Innovations disruptives'],
        negative: ['Obsolescence partielle', 'Dépendance technologique']
      },
      personal: {
        positive: ['Développement personnel important', 'Équilibre vie pro/perso'],
        negative: ['Stress accru', 'Challengs personnels']
      }
    };

    const domainDesc = descriptions[domain] || descriptions.social;
    const options = impact > 0 ? domainDesc.positive : domainDesc.negative;
    return options[Math.floor(Math.random() * options.length)];
  }

  /**
   * Verrouille un futur comme cible
   */
  lockFuture(timelineId: string): boolean {
    const timeline = this.timelines.get(timelineId);
    if (!timeline) return false;

    // Déverrouille tous les autres
    for (const t of this.timelines.values()) {
      t.locked = false;
    }

    timeline.locked = true;
    this.emit('future:locked', { timelineId });
    console.log(`[FutureLocker] Futur verrouillé: ${timeline.name}`);

    return true;
  }

  /**
   * Déverrouille tous les futurs
   */
  unlockAll(): void {
    for (const timeline of this.timelines.values()) {
      timeline.locked = false;
    }
    this.emit('futures:unlocked');
  }

  /**
   * Obtient le futur verrouillé
   */
  getLockedFuture(): FutureTimeline | null {
    for (const timeline of this.timelines.values()) {
      if (timeline.locked) return timeline;
    }
    return null;
  }

  /**
   * Compare deux futurs
   */
  compareFutures(timelineId1: string, timelineId2: string): object | null {
    const t1 = this.timelines.get(timelineId1);
    const t2 = this.timelines.get(timelineId2);

    if (!t1 || !t2) return null;

    const comparison = {
      timeline1: { id: t1.id, probability: t1.probability },
      timeline2: { id: t2.id, probability: t2.probability },
      difference: t1.probability - t2.probability,
      better: t1.probability > t2.probability ? t1.id : t2.id
    };

    return comparison;
  }

  /**
   * Recalcule les probabilités basées sur de nouvelles données
   */
  recalculateProbabilities(newData: Record<string, number>): void {
    for (const timeline of this.timelines.values()) {
      let adjustment = 0;

      for (const outcome of timeline.outcomes) {
        const factor = newData[outcome.domain] || 0;
        adjustment += outcome.impact * factor * 0.1;
      }

      timeline.probability = Math.max(0.1, Math.min(0.95, timeline.probability + adjustment));
    }

    this.emit('probabilities:recalculated');
  }

  /**
   * Statistiques des simulations
   */
  getStats(): object {
    const timelines = Array.from(this.timelines.values());
    const locked = timelines.find(t => t.locked);
    const avgProbability = timelines.length > 0
      ? timelines.reduce((sum, t) => sum + t.probability, 0) / timelines.length
      : 0;

    return {
      totalTimelines: timelines.length,
      lockedFuture: locked ? locked.id : null,
      averageProbability: avgProbability.toFixed(3),
      highestProbability: Math.max(...timelines.map(t => t.probability), 0),
      lowestProbability: Math.min(...timelines.map(t => t.probability), 0),
      domains: this.defaultDomains
    };
  }
}

export default FutureLocker;
