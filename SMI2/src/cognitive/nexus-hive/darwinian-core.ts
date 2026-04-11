/**
 * DarwinianCore - Moteur d'évolution génétique des stratégies
 * Applique les principes de sélection naturelle pour optimiser les agents
 */

import { ReputationSystem, AgentReputation } from './reputation-system';

export interface GeneticProfile {
  agentId: string;
  genes: Gene[];
  fitness: number;
  generation: number;
  parents?: string[];
}

export interface Gene {
  name: string;
  value: any;
  mutationRate: number;
  inheritanceMode: 'DOMINANT' | 'RECESSIVE' | 'CO_DOMINANT';
}

export interface EvolutionResult {
  newGeneration: GeneticProfile[];
  bestFitness: number;
  averageFitness: number;
  diversity: number;
}

export class DarwinianCore {
  private reputationSystem: ReputationSystem;
  private population: Map<string, GeneticProfile> = new Map();
  private generationCount: number = 0;
  private mutationProbability: number = 0.1;
  private crossoverProbability: number = 0.7;

  constructor(reputationSystem: ReputationSystem) {
    this.reputationSystem = reputationSystem;
    console.log('[DarwinianCore] Initialisation du moteur d\'évolution génétique');
  }

  /**
   * Initialise une population d'agents avec des profils génétiques
   */
  initializePopulation(agentIds: string[]): void {
    console.log(`[DarwinianCore] Initialisation de ${agentIds.length} agents`);

    agentIds.forEach(agentId => {
      const profile: GeneticProfile = {
        agentId,
        genes: this.generateRandomGenes(),
        fitness: 0.5,
        generation: 0
      };
      this.population.set(agentId, profile);
    });

    this.generationCount = 1;
  }

  private generateRandomGenes(): Gene[] {
    const geneTemplates = [
      { name: 'risk_tolerance', range: [0, 1] },
      { name: 'exploration_rate', range: [0, 1] },
      { name: 'learning_speed', range: [0.01, 0.5] },
      { name: 'social_factor', range: [0, 1] },
      { name: 'creativity_index', range: [0, 1] },
      { name: 'caution_level', range: [0, 1] },
      { name: 'adaptation_speed', range: [0.01, 0.3] },
      { name: 'cooperation_tendency', range: [0, 1] }
    ];

    return geneTemplates.map(template => ({
      name: template.name,
      value: template.range[0] + Math.random() * (template.range[1] - template.range[0]),
      mutationRate: 0.1,
      inheritanceMode: 'CO_DOMINANT' as const
    }));
  }

  /**
   * Exécute un cycle complet d'évolution
   */
  async evolve(): Promise<EvolutionResult> {
    console.log(`[DarwinianCore] Début de l'évolution - Génération ${this.generationCount}`);

    // Évaluation de la fitness basée sur la réputation
    this.evaluateFitness();

    // Sélection des meilleurs
    const selected = this.naturalSelection();

    // Reproduction avec croisement
    const offspring = this.crossover(selected);

    // Mutation
    const mutated = this.mutate(offspring);

    // Remplacement de la population
    this.population = new Map(mutated.map(p => [p.agentId, p]));

    // Calcul des statistiques
    const fitnessValues = mutated.map(p => p.fitness);
    const result: EvolutionResult = {
      newGeneration: mutated,
      bestFitness: Math.max(...fitnessValues),
      averageFitness: fitnessValues.reduce((a, b) => a + b, 0) / fitnessValues.length,
      diversity: this.calculateDiversity(mutated)
    };

    this.generationCount++;
    console.log(`[DarwinianCore] Évolution terminée - Meilleure fitness: ${result.bestFitness.toFixed(3)}, Moyenne: ${result.averageFitness.toFixed(3)}`);

    return result;
  }

  private evaluateFitness(): void {
    for (const [agentId, profile] of this.population.entries()) {
      const reputation = this.reputationSystem.getOrCreateReputation(agentId);
      profile.fitness = reputation.score;
    }
  }

  private naturalSelection(): GeneticProfile[] {
    const profiles = Array.from(this.population.values());
    profiles.sort((a, b) => b.fitness - a.fitness);
    const selectedCount = Math.max(2, Math.floor(profiles.length * 0.5));
    return profiles.slice(0, selectedCount);
  }

  private crossover(parents: GeneticProfile[]): GeneticProfile[] {
    const offspring: GeneticProfile[] = [];
    const targetSize = this.population.size;

    while (offspring.length < targetSize) {
      const parent1 = parents[Math.floor(Math.random() * parents.length)];
      const parent2 = parents[Math.floor(Math.random() * parents.length)];

      if (Math.random() < this.crossoverProbability && parent1.agentId !== parent2.agentId) {
        const child = this.performCrossover(parent1, parent2);
        offspring.push(child);
      } else {
        offspring.push({ ...parent1, genes: parent1.genes.map(g => ({ ...g })) });
      }
    }

    return offspring;
  }

  private performCrossover(parent1: GeneticProfile, parent2: GeneticProfile): GeneticProfile {
    const childGenes: Gene[] = parent1.genes.map((gene, idx) => {
      const gene2 = parent2.genes[idx];
      
      switch (gene.inheritanceMode) {
        case 'DOMINANT':
          return gene.value > gene2.value ? { ...gene } : { ...gene2 };
        case 'RECESSIVE':
          return gene.value < gene2.value ? { ...gene } : { ...gene2 };
        case 'CO_DOMINANT':
        default:
          const weight = Math.random();
          return {
            ...gene,
            value: gene.value * weight + gene2.value * (1 - weight)
          };
      }
    });

    return {
      agentId: `gen${this.generationCount + 1}-${Math.random().toString(36).substr(2, 6)}`,
      genes: childGenes,
      fitness: 0.5,
      generation: this.generationCount + 1,
      parents: [parent1.agentId, parent2.agentId]
    };
  }

  private mutate(population: GeneticProfile[]): GeneticProfile[] {
    return population.map(profile => {
      const mutatedGenes = profile.genes.map(gene => {
        if (Math.random() < gene.mutationRate * this.mutationProbability) {
          const mutationStrength = 0.1;
          const delta = (Math.random() - 0.5) * mutationStrength;
          return {
            ...gene,
            value: Math.min(Math.max(gene.value + delta, 0), 1)
          };
        }
        return { ...gene };
      });

      return { ...profile, genes: mutatedGenes };
    });
  }

  private calculateDiversity(population: GeneticProfile[]): number {
    if (population.length < 2) return 0;
    const geneNames = population[0].genes.map(g => g.name);
    let totalVariance = 0;

    geneNames.forEach(geneName => {
      const values = population.map(p => {
        const gene = p.genes.find(g => g.name === geneName);
        return gene ? gene.value : 0;
      });

      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
      totalVariance += variance;
    });

    return totalVariance / geneNames.length;
  }

  getBestProfile(): GeneticProfile | null {
    const profiles = Array.from(this.population.values());
    if (profiles.length === 0) return null;
    profiles.sort((a, b) => b.fitness - a.fitness);
    return profiles[0];
  }

  getEvolutionStats(): {
    generation: number;
    populationSize: number;
    averageFitness: number;
    bestFitness: number;
    diversity: number;
  } {
    const profiles = Array.from(this.population.values());
    const fitnessValues = profiles.map(p => p.fitness);

    return {
      generation: this.generationCount,
      populationSize: profiles.length,
      averageFitness: fitnessValues.length > 0 ? fitnessValues.reduce((a, b) => a + b, 0) / fitnessValues.length : 0,
      bestFitness: fitnessValues.length > 0 ? Math.max(...fitnessValues) : 0,
      diversity: this.calculateDiversity(profiles)
    };
  }
}

export default DarwinianCore;
