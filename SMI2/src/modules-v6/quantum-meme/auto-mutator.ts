/**
 * AutoMutator - Mutation automatique des mèmes
 * Fait évoluer les mèmes pour maximiser la viralité
 * 
 * @module modules-v6/quantum-meme
 */

import { EventEmitter } from 'events';

export interface MemeGene {
  id: string;
  type: 'image' | 'text' | 'format' | 'timing';
  value: any;
  fitness: number;
}

export interface MemeGenome {
  id: string;
  genes: MemeGene[];
  fitness: number;
  generation: number;
  parentIds?: string[];
}

export interface MemeVariant {
  genomeId: string;
  content: any;
  metrics: {
    views: number;
    shares: number;
    engagement: number;
    velocity: number;
  };
}

export class AutoMutator extends EventEmitter {
  private genomes: Map<string, MemeGenome>;
  private variants: Map<string, MemeVariant[]>;
  private populationSize: number;
  private mutationRate: number;

  constructor(populationSize: number = 10, mutationRate: number = 0.1) {
    super();
    this.genomes = new Map();
    this.variants = new Map();
    this.populationSize = populationSize;
    this.mutationRate = mutationRate;
  }

  /**
   * Crée un génome initial pour un mème
   */
  createInitialGenome(baseContent: any): MemeGenome {
    const id = `genome_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const genes: MemeGene[] = [
      {
        id: 'img_filter',
        type: 'image',
        value: baseContent.filter || 'none',
        fitness: 0.5
      },
      {
        id: 'text_style',
        type: 'text',
        value: baseContent.textStyle || 'bold',
        fitness: 0.5
      },
      {
        id: 'caption_tone',
        type: 'text',
        value: baseContent.captionTone || 'neutral',
        fitness: 0.5
      },
      {
        id: 'format_ratio',
        type: 'format',
        value: baseContent.formatRatio || '1:1',
        fitness: 0.5
      },
      {
        id: 'post_timing',
        type: 'timing',
        value: baseContent.postTiming || 'noon',
        fitness: 0.5
      }
    ];

    const genome: MemeGenome = {
      id,
      genes,
      fitness: 0,
      generation: 0
    };

    this.genomes.set(id, genome);
    this.variants.set(id, []);

    this.emit('genome:created', { genomeId: id });
    return genome;
  }

  /**
   * Génère des variants par mutation
   */
  generateVariants(genomeId: string, count: number = 5): MemeVariant[] {
    const genome = this.genomes.get(genomeId);
    if (!genome) {
      throw new Error(`Génome ${genomeId} non trouvé`);
    }

    const variants: MemeVariant[] = [];

    for (let i = 0; i < count; i++) {
      const mutatedGenome = this.mutateGenome(genome);
      const variant: MemeVariant = {
        genomeId: mutatedGenome.id,
        content: this.genomeToContent(mutatedGenome),
        metrics: {
          views: 0,
          shares: 0,
          engagement: 0,
          velocity: 0
        }
      };

      variants.push(variant);
      
      // Stockage du variant
      const existingVariants = this.variants.get(mutatedGenome.id) || [];
      existingVariants.push(variant);
      this.variants.set(mutatedGenome.id, existingVariants);
    }

    this.emit('variants:generated', { genomeId, count: variants.length });
    return variants;
  }

  /**
   * Mutate un génome
   */
  private mutateGenome(parent: MemeGenome): MemeGenome {
    const id = `genome_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const mutatedGenes = parent.genes.map(gene => {
      if (Math.random() < this.mutationRate) {
        return {
          ...gene,
          value: this.mutateGeneValue(gene),
          fitness: gene.fitness // Reset pour évaluation
        };
      }
      return { ...gene };
    });

    const genome: MemeGenome = {
      id,
      genes: mutatedGenes,
      fitness: 0,
      generation: parent.generation + 1,
      parentIds: [parent.id]
    };

    this.genomes.set(id, genome);
    return genome;
  }

  /**
   * Mutate la valeur d'un gène
   */
  private mutateGeneValue(gene: MemeGene): any {
    const mutations: Record<string, any[]> = {
      img_filter: ['none', 'grayscale', 'sepia', 'vivid', 'noir'],
      text_style: ['bold', 'italic', 'underline', 'shadow', 'outline'],
      caption_tone: ['neutral', 'humorous', 'sarcastic', 'wholesome', 'dramatic'],
      format_ratio: ['1:1', '4:5', '9:16', '16:9', '3:4'],
      post_timing: ['morning', 'noon', 'evening', 'night', 'midnight']
    };

    const options = mutations[gene.id] || [gene.value];
    const currentIndex = options.indexOf(gene.value);
    
    // Sélectionne une option différente
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * options.length);
    } while (newIndex === currentIndex && options.length > 1);

    return options[newIndex];
  }

  /**
   * Convertit un génome en contenu
   */
  private genomeToContent(genome: MemeGenome): object {
    const content: any = {};
    
    for (const gene of genome.genes) {
      switch (gene.type) {
        case 'image':
          content.filter = gene.value;
          break;
        case 'text':
          if (gene.id === 'text_style') content.textStyle = gene.value;
          if (gene.id === 'caption_tone') content.captionTone = gene.value;
          break;
        case 'format':
          content.formatRatio = gene.value;
          break;
        case 'timing':
          content.postTiming = gene.value;
          break;
      }
    }

    return content;
  }

  /**
   * Met à jour les métriques d'un variant
   */
  updateMetrics(genomeId: string, metrics: Partial<MemeVariant['metrics']>): void {
    const variants = this.variants.get(genomeId);
    if (!variants || variants.length === 0) return;

    const variant = variants[variants.length - 1];
    Object.assign(variant.metrics, metrics);

    // Calcul de la fitness
    const fitness = this.calculateFitness(variant.metrics);
    
    const genome = this.genomes.get(genomeId);
    if (genome) {
      genome.fitness = fitness;
      
      // Mise à jour de la fitness des gènes parents
      for (const gene of genome.genes) {
        gene.fitness = fitness;
      }
    }

    this.emit('metrics:updated', { genomeId, fitness });
  }

  /**
   * Calcule la fitness d'un variant
   */
  private calculateFitness(metrics: MemeVariant['metrics']): number {
    const weights = {
      views: 0.2,
      shares: 0.4,
      engagement: 0.3,
      velocity: 0.1
    };

    // Normalisation et pondération
    const normalized = {
      views: Math.min(1, metrics.views / 10000),
      shares: Math.min(1, metrics.shares / 1000),
      engagement: Math.min(1, metrics.engagement / 100),
      velocity: Math.min(1, metrics.velocity / 50)
    };

    return (
      normalized.views * weights.views +
      normalized.shares * weights.shares +
      normalized.engagement * weights.engagement +
      normalized.velocity * weights.velocity
    );
  }

  /**
   * Sélectionne les meilleurs génomes pour reproduction
   */
  selectBestGenomes(count: number = 3): MemeGenome[] {
    const sorted = Array.from(this.genomes.values()).sort(
      (a, b) => b.fitness - a.fitness
    );

    return sorted.slice(0, count);
  }

  /**
   * Croise deux génomes
   */
  crossover(parent1Id: string, parent2Id: string): MemeGenome {
    const parent1 = this.genomes.get(parent1Id);
    const parent2 = this.genomes.get(parent2Id);

    if (!parent1 || !parent2) {
      throw new Error('Parents non trouvés');
    }

    const id = `genome_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Croisement uniforme
    const childGenes = parent1.genes.map((gene, index) => {
      const useParent1 = Math.random() > 0.5;
      const parentGene = useParent1 ? parent1.genes[index] : parent2.genes[index];
      return { ...parentGene };
    });

    const genome: MemeGenome = {
      id,
      genes: childGenes,
      fitness: 0,
      generation: Math.max(parent1.generation, parent2.generation) + 1,
      parentIds: [parent1.id, parent2.id]
    };

    this.genomes.set(id, genome);
    this.emit('genome:crossover', { genomeId: id, parents: [parent1Id, parent2Id] });

    return genome;
  }

  /**
   * Statistiques d'évolution
   */
  getStats(): object {
    const genomes = Array.from(this.genomes.values());
    const avgFitness = genomes.length > 0
      ? genomes.reduce((sum, g) => sum + g.fitness, 0) / genomes.length
      : 0;

    const bestGenome = genomes.reduce((best, g) => g.fitness > best.fitness ? g : best, genomes[0]);

    return {
      totalGenomes: genomes.length,
      averageFitness: avgFitness.toFixed(3),
      bestFitness: bestGenome?.fitness || 0,
      bestGenomeId: bestGenome?.id,
      maxGeneration: Math.max(...genomes.map(g => g.generation)),
      populationSize: this.populationSize,
      mutationRate: this.mutationRate
    };
  }
}

export default AutoMutator;
