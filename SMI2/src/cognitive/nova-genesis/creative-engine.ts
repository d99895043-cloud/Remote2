/**
 * Creative Engine - Moteur de créativité de Nova Genesis
 * Génère des idées et contenus innovants
 */

import { CreativeOutput, IdeaContext } from '../../types/global';

export class CreativeEngine {
  private ideaPool: Map<string, CreativeOutput>;
  private creativityLevel: number;

  constructor() {
    this.ideaPool = new Map();
    this.creativityLevel = 0.5;
  }

  /**
   * Génère une idée créative basée sur un contexte
   */
  async generateIdea(context: IdeaContext): Promise<CreativeOutput> {
    const id = `idea-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const output: CreativeOutput = {
      id,
      type: context.type || 'general',
      content: this.synthesizeContent(context),
      context,
      quality: this.calculateOriginality(context),
      originality: this.calculateOriginality(context),
      feasibility: this.assessFeasibility(context),
      tags: this.extractTags(context),
    };

    this.ideaPool.set(id, output);
    return output;
  }

  /**
   * Synthétise le contenu créatif
   */
  private synthesizeContent(context: IdeaContext): string {
    const themes = context.themes || ['innovation'];
    const constraints = context.constraints || [];
    
    let content = `Concept: ${themes.join(' + ')}`;
    
    if (constraints.length > 0) {
      content += ` | Constraints: ${constraints.join(', ')}`;
    }

    if (context.targetAudience) {
      content += ` | For: ${context.targetAudience}`;
    }

    // Ajout d'éléments créatifs aléatoires
    const creativeElements = [
      'Approche disruptive',
      'Perspective inattendue',
      'Combinaison novatrice',
      'Métaphore puissante',
      'Narratif engageant',
    ];

    const randomElement = creativeElements[Math.floor(Math.random() * creativeElements.length)];
    content += ` | ${randomElement}`;

    return content;
  }

  /**
   * Calcule le niveau d'originalité
   */
  private calculateOriginality(context: IdeaContext): number {
    let score = 0.5;

    // Plus il y a de thèmes combinés, plus c'est original
    if (context.themes && context.themes.length > 1) {
      score += Math.min(context.themes.length * 0.1, 0.3);
    }

    // Les contraintes stimulent la créativité
    if (context.constraints && context.constraints.length > 0) {
      score += Math.min(context.constraints.length * 0.05, 0.2);
    }

    // Facteur de créativité global
    score *= (0.8 + this.creativityLevel * 0.4);

    return Math.min(score, 1.0);
  }

  /**
   * Évalue la faisabilité
   */
  private assessFeasibility(context: IdeaContext): number {
    let score = 0.7;

    // Moins il y a de contraintes, plus c'est faisable
    if (context.constraints && context.constraints.length > 3) {
      score -= 0.2;
    }

    // Certains types sont plus complexes
    if (context.type === 'text' || context.type === 'general') {
      score -= 0.1;
    } else if (context.type === 'image' || context.type === 'video') {
      score += 0.1;
    }

    return Math.max(Math.min(score, 1.0), 0.1);
  }

  /**
   * Extrait les tags du contexte
   */
  private extractTags(context: IdeaContext): string[] {
    const tags: string[] = [];

    if (context.themes) {
      tags.push(...context.themes.map(t => t.toLowerCase().replace(/\s+/g, '-')));
    }

    if (context.type) {
      tags.push(context.type.toLowerCase());
    }

    tags.push(`creativity-${Math.round(this.creativityLevel * 10)}`);

    return tags;
  }

  /**
   * Combine plusieurs idées pour en créer une nouvelle
   */
  async combineIdeas(ideaIds: string[]): Promise<CreativeOutput | null> {
    if (ideaIds.length < 2) {
      return null;
    }

    const ideas: CreativeOutput[] = [];
    for (const id of ideaIds) {
      const idea = this.ideaPool.get(id);
      if (idea) {
        ideas.push(idea);
      }
    }

    if (ideas.length < 2) {
      return null;
    }

    const combinedContext: IdeaContext = {
      themes: ideas.flatMap(i => i.tags?.slice(0, 2) || []),
      type: ideas[0].type,
      targetAudience: ideas[0].tags?.[0] || undefined,
    };

    const combined = await this.generateIdea(combinedContext);
    combined.content = `COMBINED: ${ideas.map(i => i.content).join(' & ')}`;
    combined.originality = Math.min(ideas.reduce((sum, i) => sum + i.originality, 0) / ideas.length * 1.3, 1.0);

    return combined;
  }

  /**
   * Ajuste le niveau de créativité
   */
  setCreativityLevel(level: number): void {
    this.creativityLevel = Math.max(0, Math.min(level, 1.0));
  }

  /**
   * Récupère toutes les idées générées
   */
  getAllIdeas(): CreativeOutput[] {
    return Array.from(this.ideaPool.values());
  }
}
