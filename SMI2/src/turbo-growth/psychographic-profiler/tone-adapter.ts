/**
 * ToneAdapter - Adaptation du ton psychographique
 * Adapte le contenu au profil émotionnel de la cible
 * 
 * @module turbo-growth/psychographic-profiler
 */

import { EventEmitter } from 'events';

export interface PsychographicProfile {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
  emotionalState: 'positive' | 'neutral' | 'negative';
  communicationStyle: 'direct' | 'indirect' | 'analytical' | 'emotional';
}

export interface ContentTone {
  formality: number;
  enthusiasm: number;
  empathy: number;
  urgency: number;
  confidence: number;
}

export class ToneAdapter extends EventEmitter {
  private profiles: Map<string, PsychographicProfile>;

  constructor() {
    super();
    this.profiles = new Map();
  }

  /**
   * Enregistre un profil psychographique
   */
  registerProfile(userId: string, profile: PsychographicProfile): void {
    this.profiles.set(userId, profile);
    this.emit('profile:registered', { userId });
  }

  /**
   * Analyse le style de communication optimal
   */
  analyzeCommunicationStyle(profile: PsychographicProfile): string {
    const scores = [
      { style: 'direct', score: profile.extraversion },
      { style: 'indirect', score: profile.agreeableness },
      { style: 'analytical', score: profile.conscientiousness },
      { style: 'emotional', score: profile.openness }
    ];

    scores.sort((a, b) => b.score - a.score);
    return scores[0].style;
  }

  /**
   * Génère un ton adapté au profil
   */
  generateAdaptedTone(profile: PsychographicProfile): ContentTone {
    const style = this.analyzeCommunicationStyle(profile);

    const baseTones: Record<string, ContentTone> = {
      direct: { formality: 0.3, enthusiasm: 0.7, empathy: 0.4, urgency: 0.8, confidence: 0.9 },
      indirect: { formality: 0.6, enthusiasm: 0.5, empathy: 0.8, urgency: 0.3, confidence: 0.6 },
      analytical: { formality: 0.8, enthusiasm: 0.3, empathy: 0.4, urgency: 0.4, confidence: 0.8 },
      emotional: { formality: 0.4, enthusiasm: 0.8, empathy: 0.9, urgency: 0.6, confidence: 0.7 }
    };

    const tone = { ...baseTones[style] };

    // Ajustement basé sur l'état émotionnel
    if (profile.emotionalState === 'negative') {
      tone.empathy = Math.min(1.0, tone.empathy + 0.2);
      tone.urgency = Math.max(0.1, tone.urgency - 0.3);
    } else if (profile.emotionalState === 'positive') {
      tone.enthusiasm = Math.min(1.0, tone.enthusiasm + 0.15);
    }

    // Ajustement Big Five
    tone.confidence *= (0.8 + profile.conscientiousness * 0.4);
    tone.empathy *= (0.7 + profile.agreeableness * 0.4);

    return tone;
  }

  /**
   * Adapte un message au ton cible
   */
  adaptMessage(message: string, tone: ContentTone): string {
    let adapted = message;

    // Adjustements basés sur le ton
    if (tone.formality > 0.7) {
      adapted = this.makeMoreFormal(adapted);
    } else if (tone.formality < 0.4) {
      adapted = this.makeMoreCasual(adapted);
    }

    if (tone.enthusiasm > 0.7) {
      adapted = this.addEnthusiasm(adapted);
    }

    if (tone.empathy > 0.7) {
      adapted = this.addEmpathy(adapted);
    }

    if (tone.urgency > 0.7) {
      adapted = this.addUrgency(adapted);
    }

    return adapted;
  }

  private makeMoreFormal(text: string): string {
    const replacements: Record<string, string> = {
      'hey': 'bonjour',
      'hi': 'bonjour',
      'cool': 'excellent',
      'super': 'remarquable',
      'yeah': 'oui',
      'nope': 'non'
    };

    let result = text;
    for (const [informal, formal] of Object.entries(replacements)) {
      const regex = new RegExp(`\\b${informal}\\b`, 'gi');
      result = result.replace(regex, formal);
    }

    return result;
  }

  private makeMoreCasual(text: string): string {
    const replacements: Record<string, string> = {
      'bonjour': 'salut',
      'excellente': 'top',
      'remarquable': 'génial',
      'véhicule': 'voiture',
      'demeure': 'maison'
    };

    let result = text;
    for (const [formal, casual] of Object.entries(replacements)) {
      const regex = new RegExp(`\\b${formal}\\b`, 'gi');
      result = result.replace(regex, casual);
    }

    return result;
  }

  private addEnthusiasm(text: string): string {
    const enhancers = ['!', '🚀', '✨', '🔥'];
    const exclamations = text.match(/!/g) || [];
    
    if (exclamations.length < 2) {
      return text + enhancers[Math.floor(Math.random() * enhancers.length)];
    }
    
    return text;
  }

  private addEmpathy(text: string): string {
    const empatheticPhrases = [
      'Je comprends que ',
      'Il est normal de ',
      'Beaucoup de personnes ressentent ',
      'Votre ressenti est important '
    ];

    if (!text.match(/^(Je comprends|Il est normal|Beaucoup|Votre ressenti)/i)) {
      const phrase = empatheticPhrases[Math.floor(Math.random() * empatheticPhrases.length)];
      return phrase + text.charAt(0).toLowerCase() + text.slice(1);
    }

    return text;
  }

  private addUrgency(text: string): string {
    const urgencyWords = ['maintenant', 'immédiatement', 'sans attendre', 'dès maintenant'];
    
    if (!text.match(/(maintenant|immédiatement|sans attendre|dès maintenant)/i)) {
      const word = urgencyWords[Math.floor(Math.random() * urgencyWords.length)];
      return text + ' ' + word;
    }

    return text;
  }

  /**
   * Calcule la compatibilité entre deux profils
   */
  calculateCompatibility(profile1: PsychographicProfile, profile2: PsychographicProfile): number {
    const traits = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'];
    let totalDiff = 0;

    for (const trait of traits) {
      const diff = Math.abs(profile1[trait] - profile2[trait]);
      totalDiff += diff;
    }

    const avgDiff = totalDiff / traits.length;
    return Math.max(0, 1 - avgDiff);
  }

  /**
   * Exporte l'état pour débogage
   */
  exportState(): object {
    return {
      profilesCount: this.profiles.size,
      profiles: Array.from(this.profiles.entries())
    };
  }
}

export default ToneAdapter;
