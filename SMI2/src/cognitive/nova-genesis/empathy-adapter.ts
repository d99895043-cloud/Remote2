/**
 * Empathy Adapter - Adaptateur d'empathie émotionnelle
 * Analyse et adapte les réponses selon l'état émotionnel
 */

import { CreativeOutput } from '../../types/global';

interface EmotionalState {
  valence: number; // -1 (négatif) à 1 (positif)
  arousal: number; // 0 (calme) à 1 (excité)
  dominance: number; // 0 (soumis) à 1 (dominant)
}

interface EmpathicResponse {
  content: string;
  tone: string;
  emotionalAlignment: number;
  suggestedActions: string[];
}

export class EmpathyAdapter {
  private currentEmotionalState: EmotionalState;
  private empathyLevel: number;
  private responseHistory: Map<string, EmpathicResponse>;

  constructor() {
    this.currentEmotionalState = {
      valence: 0,
      arousal: 0.5,
      dominance: 0.5,
    };
    this.empathyLevel = 0.7;
    this.responseHistory = new Map();
  }

  /**
   * Analyse le contenu pour détecter l'état émotionnel
   */
  analyzeEmotion(content: string): EmotionalState {
    const negativeWords = ['triste', 'mal', 'peur', 'colère', 'déçu', 'mauvais', 'échec'];
    const positiveWords = ['heureux', 'bien', 'joie', 'succès', 'super', 'génial', 'victoire'];
    const intenseWords = ['très', 'extrêmement', 'complètement', 'totalement', 'énormément'];

    const words = content.toLowerCase().split(/\s+/);
    
    let valenceScore = 0;
    let arousalScore = 0.5;
    let intensityMultiplier = 1;

    for (const word of words) {
      if (negativeWords.includes(word)) {
        valenceScore -= 0.2;
      } else if (positiveWords.includes(word)) {
        valenceScore += 0.2;
      }

      if (intenseWords.includes(word)) {
        intensityMultiplier += 0.3;
      }
    }

    arousalScore = Math.min(1, Math.abs(valenceScore) * intensityMultiplier + 0.3);
    valenceScore = Math.max(-1, Math.min(1, valenceScore));

    this.currentEmotionalState = {
      valence: valenceScore,
      arousal: arousalScore,
      dominance: 0.5 + valenceScore * 0.2,
    };

    return this.currentEmotionalState;
  }

  /**
   * Génère une réponse empathique adaptée
   */
  generateEmpathicResponse(
    input: string,
    baseResponse: CreativeOutput
  ): EmpathicResponse {
    const emotion = this.analyzeEmotion(input);
    
    const tone = this.determineTone(emotion);
    const adaptedContent = this.adaptContent(baseResponse.content, emotion);
    const actions = this.suggestActions(emotion);

    const response: EmpathicResponse = {
      content: adaptedContent,
      tone,
      emotionalAlignment: this.calculateAlignment(emotion),
      suggestedActions: actions,
    };

    this.responseHistory.set(Date.now().toString(), response);
    return response;
  }

  /**
   * Détermine le ton approprié
   */
  private determineTone(emotion: EmotionalState): string {
    if (emotion.valence < -0.5) {
      return emotion.arousal > 0.7 ? 'SUPPORTIF_URGENT' : 'DOUX_COMPREHENSIF';
    } else if (emotion.valence > 0.5) {
      return emotion.arousal > 0.7 ? 'ENTHOUSIASTE' : 'CALME_POSITIF';
    } else {
      return emotion.arousal > 0.6 ? 'DYNAMIQUE' : 'NEUTRE_BIENVEILLANT';
    }
  }

  /**
   * Adapte le contenu selon l'émotion
   */
  private adaptContent(content: string, emotion: EmotionalState): string {
    let adapted = content;

    // Ajout de marqueurs empathiques
    const prefixes: Record<string, string> = {
      negative_low: 'Je comprends que c\'est difficile. ',
      negative_high: 'Je sens votre détresse. ',
      positive_low: 'C\'est une belle nouvelle. ',
      positive_high: 'Quelle excellente nouvelle! ',
      neutral: '',
    };

    let key = 'neutral';
    if (emotion.valence < -0.3) {
      key = emotion.arousal > 0.6 ? 'negative_high' : 'negative_low';
    } else if (emotion.valence > 0.3) {
      key = emotion.arousal > 0.6 ? 'positive_high' : 'positive_low';
    }

    adapted = prefixes[key] + adapted;

    // Ajustement de la longueur selon l'arousal
    if (emotion.arousal > 0.8) {
      adapted = adapted.split('. ').slice(0, 2).join('. ') + '.';
    } else if (emotion.arousal < 0.3) {
      adapted += ' Prenez le temps qu\'il faut.';
    }

    return adapted;
  }

  /**
   * Suggère des actions adaptées
   */
  private suggestActions(emotion: EmotionalState): string[] {
    const actions: string[] = [];

    if (emotion.valence < -0.5) {
      actions.push('Respirer profondément');
      actions.push('Prendre une pause');
      if (emotion.arousal > 0.7) {
        actions.push('Écrire ses pensées');
      } else {
        actions.push('Parler à quelqu\'un de confiance');
      }
    } else if (emotion.valence > 0.5) {
      actions.push('Célébrer ce moment');
      actions.push('Partager cette joie');
      if (emotion.arousal > 0.7) {
        actions.push('Canaliser cette énergie dans un projet');
      }
    } else {
      actions.push('Continuer l\'exploration');
      actions.push('Rester curieux');
    }

    return actions;
  }

  /**
   * Calcule le niveau d'alignement émotionnel
   */
  private calculateAlignment(emotion: EmotionalState): number {
    const baseAlignment = this.empathyLevel;
    
    // Meilleur alignement pour les émotions modérées
    const moderationFactor = 1 - Math.abs(emotion.valence) * 0.2;
    const arousalFactor = 1 - Math.abs(emotion.arousal - 0.5) * 0.3;

    return baseAlignment * moderationFactor * arousalFactor;
  }

  /**
   * Définit le niveau d'empathie
   */
  setEmpathyLevel(level: number): void {
    this.empathyLevel = Math.max(0, Math.min(level, 1.0));
  }

  /**
   * Obtient l'historique des réponses
   */
  getResponseHistory(): EmpathicResponse[] {
    return Array.from(this.responseHistory.values());
  }

  /**
   * Réinitialise l'état émotionnel
   */
  reset(): void {
    this.currentEmotionalState = {
      valence: 0,
      arousal: 0.5,
      dominance: 0.5,
    };
  }

  /**
   * Obtient l'état émotionnel actuel
   */
  getCurrentState(): EmotionalState {
    return { ...this.currentEmotionalState };
  }
}
