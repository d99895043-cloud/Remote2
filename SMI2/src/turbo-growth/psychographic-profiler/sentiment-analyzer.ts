/**
 * Sentiment Analyzer - Analyseur de sentiments psychographiques
 * Détecte et classe les émotions dans le contenu
 */

interface SentimentResult {
  polarity: number; // -1 (négatif) à 1 (positif)
  subjectivity: number; // 0 (objectif) à 1 (subjectif)
  emotions: Record<string, number>;
  confidence: number;
  category: SentimentCategory;
}

type SentimentCategory = 
  | 'VERY_NEGATIVE'
  | 'NEGATIVE'
  | 'NEUTRAL'
  | 'POSITIVE'
  | 'VERY_POSITIVE';

export class SentimentAnalyzer {
  private positiveWords: Set<string>;
  private negativeWords: Set<string>;
  private intensifiers: Set<string>;
  private negators: Set<string>;

  constructor() {
    this.positiveWords = new Set([
      'bon', 'bien', 'super', 'génial', 'excellent', 'merveilleux',
      'heureux', 'joie', 'amour', 'aimer', 'adorer', 'fantastique',
      'incroyable', 'parfait', 'réussi', 'succès', 'victoire', 'beau',
      'magnifique', 'extraordinaire', 'formidable', 'top', 'cool',
    ]);

    this.negativeWords = new Set([
      'mauvais', 'mal', 'terrible', 'horrible', 'décevant', 'triste',
      'colère', 'fâché', 'détester', 'haïr', 'échec', 'nul',
      'affreux', 'désastreux', 'catastrophique', 'moche', 'raté',
    ]);

    this.intensifiers = new Set([
      'très', 'extrêmement', 'complètement', 'totalement', 'énormément',
      'vraiment', 'réellement', 'absolument', 'particulièrement',
    ]);

    this.negators = new Set([
      'ne', 'pas', 'jamais', 'plus', 'rien', 'aucun', 'ni', 'non',
    ]);
  }

  /**
   * Analyse le sentiment d'un texte
   */
  analyze(text: string): SentimentResult {
    const words = text.toLowerCase().split(/\s+/);
    
    let polarityScore = 0;
    let subjectivityScore = 0.5;
    let intensifierActive = false;
    let negatorActive = false;
    const emotions: Record<string, number> = {
      joy: 0,
      sadness: 0,
      anger: 0,
      fear: 0,
      surprise: 0,
      disgust: 0,
    };

    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      // Vérifie les intensificateurs
      if (this.intensifiers.has(word)) {
        intensifierActive = true;
        continue;
      }

      // Vérifie les négateurs
      if (this.negators.has(word)) {
        negatorActive = true;
        continue;
      }

      // Analyse les mots positifs
      if (this.positiveWords.has(word)) {
        let score = 0.3;
        if (intensifierActive) score *= 1.5;
        if (negatorActive) score *= -0.5;
        
        polarityScore += score;
        subjectivityScore += 0.1;
        emotions.joy += Math.abs(score);
        
        intensifierActive = false;
        negatorActive = false;
      }

      // Analyse les mots négatifs
      if (this.negativeWords.has(word)) {
        let score = -0.3;
        if (intensifierActive) score *= 1.5;
        if (negatorActive) score *= -0.5;
        
        polarityScore += score;
        subjectivityScore += 0.1;

        // Classification des émotions négatives
        if (['triste', 'décevant'].includes(word)) {
          emotions.sadness += Math.abs(score);
        } else if (['colère', 'fâché'].includes(word)) {
          emotions.anger += Math.abs(score);
        } else if (['terrible', 'horrible'].includes(word)) {
          emotions.fear += Math.abs(score);
        } else {
          emotions.disgust += Math.abs(score);
        }
        
        intensifierActive = false;
        negatorActive = false;
      }
    }

    // Normalisation des scores
    polarityScore = Math.max(-1, Math.min(1, polarityScore));
    subjectivityScore = Math.max(0, Math.min(1, subjectivityScore));

    // Normalisation des émotions
    const totalEmotion = Object.values(emotions).reduce((a, b) => a + b, 0);
    if (totalEmotion > 0) {
      for (const emotion in emotions) {
        emotions[emotion] /= totalEmotion;
      }
    }

    // Détermination de la catégorie
    const category = this.categorize(polarityScore);

    // Calcul de la confiance
    const confidence = this.calculateConfidence(words.length, totalEmotion);

    return {
      polarity: polarityScore,
      subjectivity: subjectivityScore,
      emotions,
      confidence,
      category,
    };
  }

  /**
   * Catégorise le sentiment selon la polarité
   */
  private categorize(polarity: number): SentimentCategory {
    if (polarity >= 0.6) return 'VERY_POSITIVE';
    if (polarity >= 0.2) return 'POSITIVE';
    if (polarity >= -0.2) return 'NEUTRAL';
    if (polarity >= -0.6) return 'NEGATIVE';
    return 'VERY_NEGATIVE';
  }

  /**
   * Calcule le niveau de confiance
   */
  private calculateConfidence(wordCount: number, emotionIntensity: number): number {
    const lengthFactor = Math.min(wordCount / 20, 1);
    const emotionFactor = Math.min(emotionIntensity * 2, 1);
    
    return (lengthFactor * 0.6 + emotionFactor * 0.4);
  }

  /**
   * Compare deux textes
   */
  compare(text1: string, text2: string): { 
    similarity: number;
    difference: number;
    trend: 'IMPROVING' | 'DECLINING' | 'STABLE'
  } {
    const result1 = this.analyze(text1);
    const result2 = this.analyze(text2);

    const polarityDiff = result2.polarity - result1.polarity;
    const similarity = 1 - Math.abs(polarityDiff);

    let trend: 'IMPROVING' | 'DECLINING' | 'STABLE' = 'STABLE';
    if (polarityDiff > 0.1) trend = 'IMPROVING';
    else if (polarityDiff < -0.1) trend = 'DECLINING';

    return {
      similarity,
      difference: Math.abs(polarityDiff),
      trend,
    };
  }

  /**
   * Analyse un ensemble de textes
   */
  batchAnalyze(texts: string[]): {
    averagePolarity: number;
    distribution: Record<SentimentCategory, number>;
    dominantEmotion: string;
  } {
    const results = texts.map(t => this.analyze(t));
    
    const averagePolarity = results.reduce((sum, r) => sum + r.polarity, 0) / results.length;

    const distribution: Record<SentimentCategory, number> = {
      VERY_NEGATIVE: 0,
      NEGATIVE: 0,
      NEUTRAL: 0,
      POSITIVE: 0,
      VERY_POSITIVE: 0,
    };

    const emotionTotals: Record<string, number> = {};

    for (const result of results) {
      distribution[result.category]++;
      
      for (const [emotion, score] of Object.entries(result.emotions)) {
        emotionTotals[emotion] = (emotionTotals[emotion] || 0) + score;
      }
    }

    // Conversion en pourcentages
    for (const cat in distribution) {
      distribution[cat as SentimentCategory] = distribution[cat as SentimentCategory] / results.length;
    }

    // Émotion dominante
    const dominantEmotion = Object.entries(emotionTotals)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'neutral';

    return {
      averagePolarity,
      distribution,
      dominantEmotion,
    };
  }
}
