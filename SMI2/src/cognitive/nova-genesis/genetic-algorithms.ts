/**
 * Genetic Algorithms - Algorithmes génétiques pour l'évolution
 * Implémente la sélection naturelle et la mutation
 */

import { CreativeOutput } from '../../types/global';

interface Genome {
  id: string;
  genes: number[];
  fitness: number;
  generation: number;
}

export class GeneticAlgorithms {
  private population: Genome[];
  private mutationRate: number;
  private crossoverRate: number;
  private populationSize: number;

  constructor(populationSize: number = 50) {
    this.populationSize = populationSize;
    this.mutationRate = 0.1;
    this.crossoverRate = 0.7;
    this.population = [];
    this.initializePopulation();
  }

  /**
   * Initialise la population aléatoirement
   */
  private initializePopulation(): void {
    this.population = [];
    for (let i = 0; i < this.populationSize; i++) {
      this.population.push({
        id: `genome-${Date.now()}-${i}`,
        genes: Array.from({ length: 10 }, () => Math.random()),
        fitness: 0,
        generation: 0,
      });
    }
  }

  /**
   * Évalue la fitness de chaque individu
   */
  evaluateFitness(evaluationFn: (genes: number[]) => number): void {
    for (const genome of this.population) {
      genome.fitness = evaluationFn(genome.genes);
    }
  }

  /**
   * Sélectionne un individu par tournoi
   */
  private tournamentSelection(tournamentSize: number = 5): Genome {
    const tournament: Genome[] = [];
    
    for (let i = 0; i < tournamentSize; i++) {
      const randomIndex = Math.floor(Math.random() * this.population.length);
      tournament.push(this.population[randomIndex]);
    }

    return tournament.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
  }

  /**
   * Croisement entre deux genomes
   */
  private crossover(parent1: Genome, parent2: Genome): Genome {
    if (Math.random() > this.crossoverRate) {
      return { ...parent1 };
    }

    const crossoverPoint = Math.floor(Math.random() * parent1.genes.length);
    const childGenes = [
      ...parent1.genes.slice(0, crossoverPoint),
      ...parent2.genes.slice(crossoverPoint),
    ];

    return {
      id: `child-${Date.now()}`,
      genes: childGenes,
      fitness: 0,
      generation: Math.max(parent1.generation, parent2.generation) + 1,
    };
  }

  /**
   * Mutation d'un genome
   */
  private mutate(genome: Genome): Genome {
    const mutatedGenes = genome.genes.map(gene => {
      if (Math.random() < this.mutationRate) {
        return Math.random();
      }
      return gene;
    });

    return {
      ...genome,
      genes: mutatedGenes,
    };
  }

  /**
   * Exécute une génération complète
   */
  evolve(evaluationFn: (genes: number[]) => number): Genome[] {
    // Évaluation
    this.evaluateFitness(evaluationFn);

    // Tri par fitness décroissante
    this.population.sort((a, b) => b.fitness - a.fitness);

    // Création de la nouvelle génération
    const newPopulation: Genome[] = [];

    // Élitisme: garder les 2 meilleurs
    newPopulation.push({ ...this.population[0] });
    newPopulation.push({ ...this.population[1] });

    // Remplir le reste
    while (newPopulation.length < this.populationSize) {
      const parent1 = this.tournamentSelection();
      const parent2 = this.tournamentSelection();
      
      let child = this.crossover(parent1, parent2);
      child = this.mutate(child);
      
      newPopulation.push(child);
    }

    this.population = newPopulation;
    return this.population;
  }

  /**
   * Exécute plusieurs générations
   */
  runGenerations(
    generations: number,
    evaluationFn: (genes: number[]) => number
  ): Genome {
    let bestGenome: Genome | null = null;

    for (let i = 0; i < generations; i++) {
      this.evolve(evaluationFn);
      
      const currentBest = this.population[0];
      if (!bestGenome || currentBest.fitness > bestGenome.fitness) {
        bestGenome = currentBest;
      }

      // Adaptation dynamique des taux
      if (i % 10 === 0 && i > 0) {
        this.adaptRates(i / generations);
      }
    }

    return bestGenome!;
  }

  /**
   * Adapte les taux de mutation et croisement
   */
  private adaptRates(progress: number): void {
    // Réduire la mutation au fil du temps
    this.mutationRate = Math.max(0.01, 0.1 * (1 - progress));
    
    // Augmenter légèrement le croisement
    this.crossoverRate = Math.min(0.9, 0.7 + progress * 0.2);
  }

  /**
   * Convertit un genome en CreativeOutput
   */
  genomeToCreative(genome: Genome): CreativeOutput {
    const types: CreativeOutput['type'][] = ['general', 'text', 'image', 'video'];
    const typeIndex = Math.floor(genome.genes[0] * types.length);

    return {
      id: genome.id,
      type: types[typeIndex],
      content: `Generated idea with fitness ${genome.fitness.toFixed(3)}`,
      originality: genome.fitness,
      quality: genome.fitness,
      feasibility: genome.genes.reduce((a, b) => a + b, 0) / genome.genes.length,
      context: { themes: [`generation-${genome.generation}`], type: types[typeIndex] },
      tags: [`fitness-${genome.fitness.toFixed(2)}`, `generation-${genome.generation}`],
    };
  }

  /**
   * Obtient le meilleur genome actuel
   */
  getBestGenome(): Genome | null {
    if (this.population.length === 0) return null;
    return this.population.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
  }

  /**
   * Configure le taux de mutation
   */
  setMutationRate(rate: number): void {
    this.mutationRate = Math.max(0, Math.min(rate, 1.0));
  }

  /**
   * Configure le taux de croisement
   */
  setCrossoverRate(rate: number): void {
    this.crossoverRate = Math.max(0, Math.min(rate, 1.0));
  }
}
