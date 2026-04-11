/**
 * Viral Predictor - Prédicteur de viralité des contenus
 * Analyse et prédit le potentiel viral des memes et contenus
 */

interface ViralPrediction {
  id: string;
  contentId: string;
  viralScore: number; // 0-1
  predictedReach: number;
  peakTime: number; // timestamp du pic prévu
  lifespan: number; // durée de vie en heures
  factors: ViralFactors;
  confidence: number;
  timestamp: number;
}

interface ViralFactors {
  novelty: number;
  emotionalImpact: number;
  shareability: number;
  timing: number;
  audienceFit: number;
  platformOptimization: number;
}

interface ContentMetrics {
  likes: number;
  shares: number;
  comments: number;
  views: number;
  engagementRate: number;
  growthRate: number;
}

export class ViralPredictor {
  private predictionHistory: Map<string, ViralPrediction>;
  private trendData: Map<string, number[]>;
  private baseViralThreshold: number;

  constructor() {
    this.predictionHistory = new Map();
    this.trendData = new Map();
    this.baseViralThreshold = 0.7;
  }

  /**
   * Prédit le potentiel viral d'un contenu
   */
  predict(contentId: string, metrics: ContentMetrics, context?: {
    platform?: string;
    audienceSize?: number;
    contentType?: string;
  }): ViralPrediction {
    const factors = this.analyzeFactors(metrics, context);
    const viralScore = this.calculateViralScore(factors);
    const predictedReach = this.predictReach(viralScore, context?.audienceSize || 100000);
    const peakTime = this.predictPeakTime(viralScore);
    const lifespan = this.predictLifespan(viralScore, context?.contentType);

    const prediction: ViralPrediction = {
      id: `pred-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      contentId,
      viralScore,
      predictedReach,
      peakTime,
      lifespan,
      factors,
      confidence: this.calculateConfidence(factors),
      timestamp: Date.now(),
    };

    this.predictionHistory.set(contentId, prediction);
    this.updateTrendData(contentId, viralScore);

    return prediction;
  }

  /**
   * Analyse les facteurs de viralité
   */
  private analyzeFactors(metrics: ContentMetrics, context?: any): ViralFactors {
    // Nouveauté (basée sur le taux de croissance)
    const novelty = Math.min(metrics.growthRate / 2, 1);

    // Impact émotionnel (basé sur le taux d'engagement)
    const emotionalImpact = Math.min(metrics.engagementRate * 5, 1);

    // Partageabilité (ratio shares/views)
    const shareability = metrics.views > 0 
      ? Math.min((metrics.shares / metrics.views) * 10, 1) 
      : 0;

    // Timing (simulation basée sur l'heure actuelle)
    const hour = new Date().getHours();
    const timing = this.calculateTimingScore(hour);

    // Adéquation audience (simulation)
    const audienceFit = context?.audienceSize 
      ? Math.min(Math.log(context.audienceSize) / 15, 1) 
      : 0.5;

    // Optimisation plateforme
    const platformOptimization = this.calculatePlatformOptimization(context?.platform);

    return {
      novelty,
      emotionalImpact,
      shareability,
      timing,
      audienceFit,
      platformOptimization,
    };
  }

  /**
   * Calcule le score de timing basé sur l'heure
   */
  private calculateTimingScore(hour: number): number {
    // Meilleurs moments: 9-11h, 19-21h
    if ((hour >= 9 && hour <= 11) || (hour >= 19 && hour <= 21)) {
      return 0.9 + Math.random() * 0.1;
    }
    // Moments moyens: 12-14h, 17-18h
    if ((hour >= 12 && hour <= 14) || (hour >= 17 && hour <= 18)) {
      return 0.6 + Math.random() * 0.2;
    }
    // Moments faibles: nuit
    return 0.2 + Math.random() * 0.3;
  }

  /**
   * Calcule l'optimisation plateforme
   */
  private calculatePlatformOptimization(platform?: string): number {
    const optimizations: Record<string, number> = {
      'TIKTOK': 0.85,
      'INSTAGRAM': 0.75,
      'TWITTER': 0.70,
      'FACEBOOK': 0.65,
      'LINKEDIN': 0.60,
    };

    return platform ? (optimizations[platform] || 0.5) + Math.random() * 0.2 : 0.5;
  }

  /**
   * Calcule le score viral global
   */
  private calculateViralScore(factors: ViralFactors): number {
    const weights = {
      novelty: 0.2,
      emotionalImpact: 0.25,
      shareability: 0.2,
      timing: 0.1,
      audienceFit: 0.15,
      platformOptimization: 0.1,
    };

    let score = 0;
    score += factors.novelty * weights.novelty;
    score += factors.emotionalImpact * weights.emotionalImpact;
    score += factors.shareability * weights.shareability;
    score += factors.timing * weights.timing;
    score += factors.audienceFit * weights.audienceFit;
    score += factors.platformOptimization * weights.platformOptimization;

    // Ajout d'une composante aléatoire contrôlée
    score += (Math.random() - 0.5) * 0.1;

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Prédit la portée potentielle
   */
  private predictReach(viralScore: number, baseAudience: number): number {
    if (viralScore < 0.3) {
      return baseAudience * 0.1;
    } else if (viralScore < 0.5) {
      return baseAudience * 0.5;
    } else if (viralScore < 0.7) {
      return baseAudience * 2;
    } else if (viralScore < 0.85) {
      return baseAudience * 10;
    } else {
      return baseAudience * 50; // Viral exceptionnel
    }
  }

  /**
   * Prédit le temps jusqu'au pic
   */
  private predictPeakTime(viralScore: number): number {
    const hoursToPeak = viralScore > 0.8 
      ? 2 + Math.random() * 4  // 2-6 heures pour contenu très viral
      : viralScore > 0.6 
        ? 6 + Math.random() * 12  // 6-18 heures
        : 12 + Math.random() * 36; // 12-48 heures

    return Date.now() + (hoursToPeak * 60 * 60 * 1000);
  }

  /**
   * Prédit la durée de vie
   */
  private predictLifespan(viralScore: number, contentType?: string): number {
    let baseLifespan = 24; // heures

    // Ajustement selon le score viral
    if (viralScore > 0.8) {
      baseLifespan *= 3; // Contenu viral dure plus longtemps
    } else if (viralScore < 0.4) {
      baseLifespan *= 0.5; // Contenu peu viral disparaît vite
    }

    // Ajustement selon le type de contenu
    if (contentType === 'MEME') {
      baseLifespan *= 0.7; // Les memes ont une durée de vie courte
    } else if (contentType === 'VIDEO') {
      baseLifespan *= 1.3; // Les vidéos durent plus longtemps
    }

    return baseLifespan;
  }

  /**
   * Calcule la confiance de la prédiction
   */
  private calculateConfidence(factors: ViralFactors): number {
    const variance = Object.values(factors).reduce((acc, val) => {
      const diff = val - 0.5;
      return acc + diff * diff;
    }, 0) / Object.keys(factors).length;

    // Moins il y a de variance, plus la confiance est élevée
    return Math.max(0.3, 1 - variance * 2);
  }

  /**
   * Met à jour les données de tendance
   */
  private updateTrendData(contentId: string, score: number): void {
    if (!this.trendData.has(contentId)) {
      this.trendData.set(contentId, []);
    }
    
    const data = this.trendData.get(contentId)!;
    data.push(score);
    
    // Garder seulement les 10 dernières mesures
    if (data.length > 10) {
      data.shift();
    }
  }

  /**
   * Obtient l'historique des prédictions
   */
  getPredictionHistory(): ViralPrediction[] {
    return Array.from(this.predictionHistory.values());
  }

  /**
   * Identifie les contenus à fort potentiel
   */
  identifyHighPotential(threshold?: number): ViralPrediction[] {
    const minThreshold = threshold || this.baseViralThreshold;
    
    return Array.from(this.predictionHistory.values())
      .filter(p => p.viralScore >= minThreshold)
      .sort((a, b) => b.viralScore - a.viralScore);
  }

  /**
   * Analyse la tendance d'un contenu
   */
  analyzeTrend(contentId: string): { 
    trending: boolean; 
    direction: 'UP' | 'DOWN' | 'STABLE';
    velocity: number;
  } {
    const data = this.trendData.get(contentId);
    
    if (!data || data.length < 2) {
      return { trending: false, direction: 'STABLE', velocity: 0 };
    }

    const recent = data.slice(-3);
    const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
    
    let direction: 'UP' | 'DOWN' | 'STABLE' = 'STABLE';
    if (recent[recent.length - 1] > recent[0] + 0.1) direction = 'UP';
    else if (recent[recent.length - 1] < recent[0] - 0.1) direction = 'DOWN';

    const velocity = (recent[recent.length - 1] - recent[0]) / recent.length;

    return {
      trending: avg > 0.6,
      direction,
      velocity,
    };
  }
}
