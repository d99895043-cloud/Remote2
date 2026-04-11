/**
 * Algorithm Detector - Détection des changements d'algorithme des plateformes
 * Analyse les patterns pour adapter la stratégie de contenu
 */

export interface PlatformAlgorithm {
  platform: string;
  version: string;
  detectedAt: number;
  confidence: number;
  factors: AlgorithmFactor[];
}

export interface AlgorithmFactor {
  name: string;
  weight: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  impact: 'high' | 'medium' | 'low';
}

export interface EngagementMetrics {
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  clickThrough: number;
  watchTime: number;
}

export class AlgoDetector {
  private historicalData: Map<string, EngagementMetrics[]>;
  private detectedAlgorithms: Map<string, PlatformAlgorithm>;
  private analysisWindow: number;

  constructor(analysisWindowMs: number = 604800000) { // 7 jours par défaut
    this.historicalData = new Map();
    this.detectedAlgorithms = new Map();
    this.analysisWindow = analysisWindowMs;
  }

  /**
   * Enregistre des métriques d'engagement
   */
  recordMetrics(platform: string, metrics: EngagementMetrics): void {
    const history = this.historicalData.get(platform) || [];
    history.push({ ...metrics, timestamp: Date.now() });
    
    // Garder seulement la fenêtre d'analyse
    const cutoff = Date.now() - this.analysisWindow;
    const filtered = history.filter(m => (m as any).timestamp > cutoff);
    
    this.historicalData.set(platform, filtered);
  }

  /**
   * Analyse les changements d'algorithme
   */
  analyzePlatform(platform: string): PlatformAlgorithm | null {
    const history = this.historicalData.get(platform);
    if (!history || history.length < 10) {
      return null;
    }

    const factors = this.detectFactors(history);
    const confidence = this.calculateConfidence(factors, history);
    
    const algorithm: PlatformAlgorithm = {
      platform,
      version: this.generateVersionString(),
      detectedAt: Date.now(),
      confidence,
      factors
    };

    this.detectedAlgorithms.set(platform, algorithm);
    return algorithm;
  }

  private detectFactors(history: EngagementMetrics[]): AlgorithmFactor[] {
    const factors: AlgorithmFactor[] = [];

    // Analyse de l'importance des vidéos
    const videoTrend = this.analyzeTrend(history, 'watchTime');
    if (videoTrend.significance > 0.7) {
      factors.push({
        name: 'video_content_priority',
        weight: videoTrend.strength,
        trend: videoTrend.direction,
        impact: videoTrend.significance > 0.8 ? 'high' : 'medium'
      });
    }

    // Analyse de l'engagement authentique
    const commentTrend = this.analyzeTrend(history, 'comments');
    factors.push({
      name: 'authentic_engagement',
      weight: commentTrend.strength,
      trend: commentTrend.direction,
      impact: 'high'
    });

    // Analyse du temps de visionnage
    const saveTrend = this.analyzeTrend(history, 'saves');
    if (saveTrend.significance > 0.5) {
      factors.push({
        name: 'content_value_signal',
        weight: saveTrend.strength,
        trend: saveTrend.direction,
        impact: saveTrend.significance > 0.7 ? 'high' : 'medium'
      });
    }

    // Détection de la fréquence optimale
    const frequencyFactor = this.detectFrequencyPattern(history);
    if (frequencyFactor) {
      factors.push(frequencyFactor);
    }

    return factors;
  }

  private analyzeTrend(
    history: EngagementMetrics[], 
    metric: keyof EngagementMetrics
  ): { strength: number; direction: 'increasing' | 'decreasing' | 'stable'; significance: number } {
    const values = history.map(h => h[metric] as number);
    if (values.length < 2) {
      return { strength: 0, direction: 'stable', significance: 0 };
    }

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const avg1 = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const change = (avg2 - avg1) / (avg1 || 1);
    const strength = Math.abs(change);
    
    let direction: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (change > 0.15) direction = 'increasing';
    else if (change < -0.15) direction = 'decreasing';

    const significance = Math.min(1, strength * 2);

    return { strength, direction, significance };
  }

  private detectFrequencyPattern(history: EngagementMetrics[]): AlgorithmFactor | null {
    // Simulation de détection de pattern de fréquence
    const recentEngagement = history.slice(-7);
    const avgEngagement = recentEngagement.reduce((sum, m) => 
      sum + m.likes + m.comments + m.shares, 0) / recentEngagement.length;

    if (avgEngagement > 1000) {
      return {
        name: 'posting_frequency_sensitivity',
        weight: 0.6,
        trend: 'stable',
        impact: 'medium'
      };
    }

    return null;
  }

  private calculateConfidence(factors: AlgorithmFactor[], history: EngagementMetrics[]): number {
    const baseConfidence = 0.5;
    const dataQuality = Math.min(1, history.length / 30);
    const factorStrength = factors.reduce((sum, f) => sum + f.weight, 0) / (factors.length || 1);
    
    return Math.min(0.95, baseConfidence + dataQuality * 0.3 + factorStrength * 0.2);
  }

  private generateVersionString(): string {
    const major = Math.floor(Math.random() * 5) + 1;
    const minor = Math.floor(Math.random() * 10);
    const patch = Math.floor(Math.random() * 20);
    return `v${major}.${minor}.${patch}`;
  }

  /**
   * Compare deux versions d'algorithme
   */
  compareVersions(platform: string, previousVersion: string): {
    changed: boolean;
    changes: string[];
    severity: 'major' | 'minor' | 'patch'
  } {
    const current = this.detectedAlgorithms.get(platform);
    if (!current) {
      return { changed: false, changes: [], severity: 'patch' };
    }

    const changes: string[] = [];
    
    // Comparaison des facteurs
    for (const factor of current.factors) {
      if (factor.impact === 'high') {
        changes.push(`${factor.name}: ${factor.trend}`);
      }
    }

    const severity = changes.length > 2 ? 'major' : changes.length > 0 ? 'minor' : 'patch';

    return {
      changed: changes.length > 0,
      changes,
      severity
    };
  }

  /**
   * Retourne l'algorithme détecté pour une plateforme
   */
  getDetectedAlgorithm(platform: string): PlatformAlgorithm | null {
    return this.detectedAlgorithms.get(platform) || null;
  }

  /**
   * Statistiques de détection
   */
  getDetectionStats(): {
    platformsMonitored: number;
    algorithmsDetected: number;
    avgConfidence: number;
    highImpactChanges: number;
  } {
    const algorithms = Array.from(this.detectedAlgorithms.values());
    const avgConfidence = algorithms.reduce((sum, a) => sum + a.confidence, 0) / (algorithms.length || 1);
    const highImpactChanges = algorithms.reduce((sum, a) => 
      sum + a.factors.filter(f => f.impact === 'high').length, 0);

    return {
      platformsMonitored: this.historicalData.size,
      algorithmsDetected: algorithms.length,
      avgConfidence,
      highImpactChanges
    };
  }
}
