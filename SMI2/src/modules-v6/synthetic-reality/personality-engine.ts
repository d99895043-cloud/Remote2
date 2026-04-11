/**
 * PersonalityEngine - Moteur de personnalité pour avatars synthétiques
 * Génère et gère des personnalités cohérentes pour influenceurs virtuels
 * 
 * @module modules-v6/synthetic-reality
 */

import { EventEmitter } from 'events';

export interface PersonalityTrait {
  name: string;
  value: number; // 0-1
  stability: number; // 0-1 (résistance au changement)
}

export interface PersonalityProfile {
  id: string;
  name: string;
  traits: Map<string, PersonalityTrait>;
  interests: string[];
  communicationStyle: {
    formality: number;
    warmth: number;
    humor: number;
    assertiveness: number;
  };
  values: string[];
  quirks: string[];
}

export interface InteractionContext {
  topic: string;
  audience: string[];
  platform: string;
  mood?: string;
}

export class PersonalityEngine extends EventEmitter {
  private personalities: Map<string, PersonalityProfile>;
  private interactionHistory: Map<string, any[]>;

  constructor() {
    super();
    this.personalities = new Map();
    this.interactionHistory = new Map();
  }

  /**
   * Crée une nouvelle personnalité
   */
  createPersonality(config: {
    name: string;
    baseTraits?: Record<string, number>;
    interests?: string[];
    values?: string[];
  }): PersonalityProfile {
    const id = `personality_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Traits Big Five par défaut avec variations
    const defaultTraits: Record<string, number> = {
      openness: 0.5,
      conscientiousness: 0.5,
      extraversion: 0.5,
      agreeableness: 0.5,
      neuroticism: 0.5
    };

    const traits = new Map<string, PersonalityTrait>();
    
    // Initialisation des traits
    const mergedTraits = { ...defaultTraits, ...config.baseTraits };
    for (const [name, value] of Object.entries(mergedTraits)) {
      traits.set(name, {
        name,
        value: Math.max(0, Math.min(1, value)),
        stability: 0.7 + Math.random() * 0.3
      });
    }

    const profile: PersonalityProfile = {
      id,
      name: config.name,
      traits,
      interests: config.interests || [],
      communicationStyle: {
        formality: 0.3 + Math.random() * 0.4,
        warmth: 0.4 + Math.random() * 0.4,
        humor: 0.2 + Math.random() * 0.5,
        assertiveness: 0.3 + Math.random() * 0.4
      },
      values: config.values || ['authenticity', 'creativity'],
      quirks: this.generateQuirks(traits)
    };

    this.personalities.set(id, profile);
    this.interactionHistory.set(id, []);

    this.emit('personality:created', { id, name: config.name });
    console.log(`[PersonalityEngine] Personnalité créée: ${config.name}`);

    return profile;
  }

  /**
   * Génère des particularités basées sur les traits
   */
  private generateQuirks(traits: Map<string, PersonalityTrait>): string[] {
    const quirks: string[] = [];
    const possibleQuirks: Record<string, string[]> = {
      highOpenness: ['curieux de tout', 'aime les expériences nouvelles', 'pose beaucoup de questions'],
      highExtraversion: ['parle facilement aux inconnus', 'adore les événements sociaux', 'énergique'],
      highConscientiousness: ['toujours à l\'heure', 'organisé', 'détailliste'],
      highAgreeableness: ['toujours bienveillant', 'évite les conflits', 'à l\'écoute'],
      highNeuroticism: ['s\'inquiète facilement', 'émotif', 'sensible aux critiques']
    };

    for (const [traitName, trait] of traits.entries()) {
      if (trait.value > 0.7) {
        const quirkKey = `high${traitName.charAt(0).toUpperCase() + traitName.slice(1)}`;
        if (possibleQuirks[quirkKey]) {
          const quirkList = possibleQuirks[quirkKey];
          quirks.push(quirkList[Math.floor(Math.random() * quirkList.length)]);
        }
      }
    }

    return quirks;
  }

  /**
   * Génère une réponse adaptée à la personnalité
   */
  generateResponse(personalityId: string, context: InteractionContext, input: string): string {
    const personality = this.personalities.get(personalityId);
    if (!personality) {
      throw new Error(`Personnalité ${personalityId} non trouvée`);
    }

    // Analyse du contexte et génération de réponse
    const tone = this.calculateTone(personality, context);
    const content = this.generateContent(personality, context, input, tone);

    // Enregistrement dans l'historique
    this.interactionHistory.get(personalityId)?.push({
      timestamp: Date.now(),
      context,
      input,
      output: content,
      tone
    });

    this.emit('response:generated', { personalityId, context });
    return content;
  }

  /**
   * Calcule le ton de la réponse
   */
  private calculateTone(personality: PersonalityProfile, context: InteractionContext): object {
    const style = personality.communicationStyle;
    const extraversion = personality.traits.get('extraversion')?.value || 0.5;
    const agreeableness = personality.traits.get('agreeableness')?.value || 0.5;

    return {
      formality: style.formality * (context.platform === 'linkedin' ? 1.3 : 0.8),
      enthusiasm: style.warmth * extraversion * (context.mood === 'exciting' ? 1.2 : 1.0),
      empathy: style.warmth * agreeableness,
      humor: style.humor * (context.platform !== 'linkedin' ? 1.0 : 0.5),
      confidence: style.assertiveness * extraversion
    };
  }

  /**
   * Génère le contenu de la réponse
   */
  private generateContent(
    personality: PersonalityProfile,
    context: InteractionContext,
    input: string,
    tone: any
  ): string {
    // Templates de réponse basés sur le ton
    const templates = [
      `Salut ! ${this.addEnthusiasm(input, tone.enthusiasm)}`,
      `Je pense que ${input.toLowerCase()} est intéressant. ${this.addInsight(personality, context.topic)}`,
      `${this.getGreeting(personality)}! Parlons de ${context.topic}.`,
      `Excellente question ! ${this.generateOpinion(personality, input)}`
    ];

    const selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
    
    // Ajout d'emojis si approprié
    if (tone.enthusiasm > 0.6 && context.platform !== 'linkedin') {
      const emojis = ['🚀', '✨', '💡', '🔥', '👍'];
      return selectedTemplate + ' ' + emojis[Math.floor(Math.random() * emojis.length)];
    }

    return selectedTemplate;
  }

  private addEnthusiasm(text: string, level: number): string {
    if (level > 0.7) {
      return text.replace('.', '!') + ' Super !';
    }
    return text;
  }

  private addInsight(personality: PersonalityProfile, topic: string): string {
    const insights = [
      `Cela me rappelle quelque chose sur ${topic}...`,
      `J'ai appris récemment que ${topic} évolue rapidement.`,
      `Mon expérience avec ${topic} m'a beaucoup appris.`
    ];
    return insights[Math.floor(Math.random() * insights.length)];
  }

  private getGreeting(personality: PersonalityProfile): string {
    const greetings = ['Bonjour', 'Salut', 'Coucou', 'Hey'];
    const warmth = personality.communicationStyle.warmth;
    
    if (warmth > 0.7) return greetings[Math.floor(Math.random() * greetings.length)];
    return 'Bonjour';
  }

  private generateOpinion(personality: PersonalityProfile, topic: string): string {
    const openness = personality.traits.get('openness')?.value || 0.5;
    
    if (openness > 0.6) {
      return `Je trouve que ${topic} ouvre de nouvelles perspectives fascinantes !`;
    } else {
      return `Je préfère prendre le temps de réfléchir à ${topic}.`;
    }
  }

  /**
   * Fait évoluer la personnalité basée sur les interactions
   */
  evolvePersonality(personalityId: string, feedback: { positive: boolean; strength: number }): void {
    const personality = this.personalities.get(personalityId);
    if (!personality) return;

    const adjustment = feedback.strength * (feedback.positive ? 0.05 : -0.03);

    // Ajustement subtil des traits
    for (const trait of personality.traits.values()) {
      if (Math.random() > trait.stability) {
        trait.value = Math.max(0, Math.min(1, trait.value + adjustment * (Math.random() - 0.3)));
      }
    }

    this.emit('personality:evolved', { personalityId, adjustment });
  }

  /**
   * Obtient une personnalité par ID
   */
  getPersonality(personalityId: string): PersonalityProfile | undefined {
    return this.personalities.get(personalityId);
  }

  /**
   * Statistiques des personnalités
   */
  getStats(): object {
    return {
      totalPersonalities: this.personalities.size,
      personalities: Array.from(this.personalities.entries()).map(([id, p]) => ({
        id,
        name: p.name,
        traitsCount: p.traits.size,
        interestsCount: p.interests.length,
        quirksCount: p.quirks.length
      }))
    };
  }
}

export default PersonalityEngine;
