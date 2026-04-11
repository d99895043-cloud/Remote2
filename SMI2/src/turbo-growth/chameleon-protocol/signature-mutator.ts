/**
 * Signature Mutator - Mutation de signature de contenu
 * Adapte le contenu pour correspondre aux signatures algorithmiques détectées
 */

import { PlatformAlgorithm, AlgorithmFactor } from './algo-detector';

export interface ContentSignature {
  format: 'video' | 'image' | 'text' | 'carousel';
  length: number;
  hashtagCount: number;
  mentionCount: number;
  emojiCount: number;
  postingTime: string;
  tone: 'professional' | 'casual' | 'humorous' | 'inspirational';
  ctaPresent: boolean;
}

export interface MutatedContent {
  original: any;
  mutated: any;
  mutations: string[];
  compatibilityScore: number;
}

export class SignatureMutator {
  private mutationHistory: Map<string, MutatedContent[]>;
  private successRates: Map<string, number>;

  constructor() {
    this.mutationHistory = new Map();
    this.successRates = new Map();
  }

  /**
   * Analyse la signature actuelle du contenu
   */
  analyzeSignature(content: any): ContentSignature {
    return {
      format: this.detectFormat(content),
      length: this.calculateLength(content),
      hashtagCount: this.countHashtags(content),
      mentionCount: this.countMentions(content),
      emojiCount: this.countEmojis(content),
      postingTime: this.getCurrentTimeSlot(),
      tone: this.detectTone(content),
      ctaPresent: this.hasCTA(content)
    };
  }

  private detectFormat(content: any): 'video' | 'image' | 'text' | 'carousel' {
    if (content.videoUrl) return 'video';
    if (content.images?.length > 1) return 'carousel';
    if (content.imageUrl) return 'image';
    return 'text';
  }

  private calculateLength(content: any): number {
    return content.text?.length || 0;
  }

  private countHashtags(content: any): number {
    const text = content.text || '';
    return (text.match(/#[\w]+/g) || []).length;
  }

  private countMentions(content: any): number {
    const text = content.text || '';
    return (text.match(/@[\w]+/g) || []).length;
  }

  private countEmojis(content: any): number {
    const text = content.text || '';
    const emojiRegex = /[\p{Emoji}]/u;
    return (text.match(emojiRegex) || []).length;
  }

  private getCurrentTimeSlot(): string {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 9) return 'morning';
    if (hour >= 9 && hour < 12) return 'mid_morning';
    if (hour >= 12 && hour < 14) return 'afternoon';
    if (hour >= 14 && hour < 18) return 'late_afternoon';
    if (hour >= 18 && hour < 21) return 'evening';
    return 'night';
  }

  private detectTone(content: any): 'professional' | 'casual' | 'humorous' | 'inspirational' {
    const text = (content.text || '').toLowerCase();
    
    if (text.includes('thank') || text.includes('please') || text.includes('professional')) {
      return 'professional';
    }
    if (text.includes('lol') || text.includes('haha') || text.includes('funny')) {
      return 'humorous';
    }
    if (text.includes('believe') || text.includes('dream') || text.includes('inspire')) {
      return 'inspirational';
    }
    return 'casual';
  }

  private hasCTA(content: any): boolean {
    const text = (content.text || '').toLowerCase();
    return text.includes('click') || text.includes('link') || 
           text.includes('subscribe') || text.includes('follow');
  }

  /**
   * Mute le contenu selon l'algorithme détecté
   */
  mutateContent(content: any, algorithm: PlatformAlgorithm): MutatedContent {
    const originalSignature = this.analyzeSignature(content);
    const mutations: string[] = [];
    const mutated = { ...content };

    // Adaptation basée sur les facteurs de l'algorithme
    for (const factor of algorithm.factors) {
      if (factor.impact === 'high' || factor.impact === 'medium') {
        const mutationResult = this.applyMutation(mutated, factor, originalSignature);
        if (mutationResult.applied) {
          mutations.push(mutationResult.description);
        }
      }
    }

    const compatibilityScore = this.calculateCompatibility(mutated, algorithm);

    const result: MutatedContent = {
      original: content,
      mutated,
      mutations,
      compatibilityScore
    };

    // Enregistrement dans l'historique
    const platformKey = algorithm.platform;
    const history = this.mutationHistory.get(platformKey) || [];
    history.push(result);
    this.mutationHistory.set(platformKey, history);

    return result;
  }

  private applyMutation(
    content: any, 
    factor: AlgorithmFactor, 
    signature: ContentSignature
  ): { applied: boolean; description: string } {
    switch (factor.name) {
      case 'video_content_priority':
        if (factor.trend === 'increasing' && signature.format !== 'video') {
          content.priority = 'convert_to_video';
          return { 
            applied: true, 
            description: 'Flagged for video conversion due to algorithm preference' 
          };
        }
        break;

      case 'authentic_engagement':
        if (signature.hashtagCount > 10) {
          content.suggestedHashtagCount = Math.min(signature.hashtagCount, 5);
          return { 
            applied: true, 
            description: 'Reduced hashtag count for authenticity' 
          };
        }
        break;

      case 'content_value_signal':
        if (!signature.ctaPresent) {
          content.suggestedCTA = 'Add value-driven call-to-action';
          return { 
            applied: true, 
            description: 'Added CTA suggestion for value signal' 
          };
        }
        break;

      case 'posting_frequency_sensitivity':
        content.optimalPostingFrequency = '2-3 times per day';
        return { 
          applied: true, 
          description: 'Set optimal posting frequency' 
        };
    }

    return { applied: false, description: '' };
  }

  private calculateCompatibility(content: any, algorithm: PlatformAlgorithm): number {
    let score = 0.7; // Score de base

    // Bonus pour chaque facteur aligné
    for (const factor of algorithm.factors) {
      if (factor.trend === 'increasing' && factor.weight > 0.5) {
        score += 0.05;
      }
    }

    // Malus pour les incompatibilités
    const signature = this.analyzeSignature(content);
    if (signature.hashtagCount > 15) {
      score -= 0.1;
    }

    return Math.min(0.95, Math.max(0.1, score));
  }

  /**
   * Optimise le timing de publication
   */
  optimizePostingTime(platform: string, historicalEngagement: any[]): string {
    if (historicalEngagement.length === 0) {
      return 'evening';
    }

    // Analyse des meilleurs moments
    const timeSlots: Record<string, number> = {};
    
    historicalEngagement.forEach(entry => {
      const slot = entry.timeSlot || 'evening';
      timeSlots[slot] = (timeSlots[slot] || 0) + entry.engagement;
    });

    // Retourne le meilleur slot
    return Object.entries(timeSlots)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'evening';
  }

  /**
   * Statistiques de mutation
   */
  getMutationStats(platform?: string): {
    totalMutations: number;
    avgCompatibilityScore: number;
    topMutations: string[];
  } {
    const platforms = platform ? [platform] : Array.from(this.mutationHistory.keys());
    
    let totalMutations = 0;
    let totalScore = 0;
    const mutationCounts: Record<string, number> = {};

    platforms.forEach(p => {
      const history = this.mutationHistory.get(p) || [];
      totalMutations += history.length;
      
      history.forEach(mutation => {
        totalScore += mutation.compatibilityScore;
        mutation.mutations.forEach(m => {
          mutationCounts[m] = (mutationCounts[m] || 0) + 1;
        });
      });
    });

    const topMutations = Object.entries(mutationCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([m]) => m);

    return {
      totalMutations,
      avgCompatibilityScore: totalMutations > 0 ? totalScore / totalMutations : 0,
      topMutations
    };
  }
}
