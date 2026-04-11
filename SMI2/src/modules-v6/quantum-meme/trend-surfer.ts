/**
 * TrendSurfer - Surf sur les tendances émergentes
 * Détecte et exploite les tendances en temps réel
 * 
 * @module modules-v6/quantum-meme
 */

import { EventEmitter } from 'events';

export interface TrendSignal {
  id: string;
  keyword: string;
  platform: string;
  velocity: number;
  acceleration: number;
  volume: number;
  sentiment: 'positive' | 'neutral' | 'negative';
  detectedAt: number;
}

export interface TrendPrediction {
  trendId: string;
  peakTime: number;
  peakVolume: number;
  confidence: number;
  recommendedAction: 'engage' | 'wait' | 'avoid';
}

export class TrendSurfer extends EventEmitter {
  private activeTrends: Map<string, TrendSignal>;
  private trendHistory: Map<string, TrendSignal[]>;
  private predictions: Map<string, TrendPrediction>;
  private detectionThreshold: number;

  constructor(threshold: number = 0.6) {
    super();
    this.activeTrends = new Map();
    this.trendHistory = new Map();
    this.predictions = new Map();
    this.detectionThreshold = threshold;
  }

  /**
   * Analyse un signal de tendance
   */
  analyzeSignal(signal: Omit<TrendSignal, 'id' | 'detectedAt'>): TrendSignal | null {
    const id = `trend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const fullSignal: TrendSignal = {
      ...signal,
      id,
      detectedAt: Date.now()
    };

    // Vérifie si le signal dépasse le seuil
    if (this.calculateTrendScore(fullSignal) < this.detectionThreshold) {
      return null;
    }

    this.activeTrends.set(id, fullSignal);
    
    // Ajout à l'historique
    const history = this.trendHistory.get(signal.keyword) || [];
    history.push(fullSignal);
    this.trendHistory.set(signal.keyword, history);

    this.emit('trend:detected', { trendId: id, keyword: signal.keyword });
    console.log(`[TrendSurfer] Tendance détectée: ${signal.keyword} (velocity: ${signal.velocity})`);

    // Génération de prédiction
    this.predictTrend(fullSignal);

    return fullSignal;
  }

  /**
   * Calcule le score de tendance
   */
  private calculateTrendScore(signal: TrendSignal): number {
    const velocityWeight = 0.4;
    const accelerationWeight = 0.3;
    const volumeWeight = 0.2;
    const sentimentWeight = 0.1;

    const sentimentScore = signal.sentiment === 'positive' ? 1 : signal.sentiment === 'neutral' ? 0.5 : 0.2;

    return (
      Math.min(1, signal.velocity / 100) * velocityWeight +
      Math.min(1, Math.max(-1, signal.acceleration)) * accelerationWeight +
      Math.min(1, signal.volume / 10000) * volumeWeight +
      sentimentScore * sentimentWeight
    );
  }

  /**
   * Prédit l'évolution d'une tendance
   */
  private predictTrend(signal: TrendSignal): void {
    const history = this.trendHistory.get(signal.keyword) || [];
    
    // Analyse simple de la trajectoire
    const avgVelocity = history.reduce((sum, s) => sum + s.velocity, 0) / history.length;
    const growthRate = signal.acceleration > 0 ? 1.2 : 0.8;
    
    const timeToPeak = signal.acceleration > 0 
      ? Math.log(100 / signal.velocity) / Math.log(growthRate)
      : 0;
    
    const peakVolume = signal.volume * Math.pow(growthRate, Math.max(1, timeToPeak));

    const prediction: TrendPrediction = {
      trendId: signal.id,
      peakTime: Date.now() + timeToPeak * 3600000, // heures -> ms
      peakVolume: Math.floor(peakVolume),
      confidence: Math.min(0.95, 0.5 + history.length * 0.1),
      recommendedAction: this.determineAction(signal, timeToPeak)
    };

    this.predictions.set(signal.id, prediction);
    this.emit('trend:predicted', { trendId: signal.id, prediction });
  }

  /**
   * Détermine l'action recommandée
   */
  private determineAction(signal: TrendSignal, timeToPeak: number): 'engage' | 'wait' | 'avoid' {
    if (signal.sentiment === 'negative') {
      return 'avoid';
    }

    if (timeToPeak < 2 && signal.velocity > 50) {
      return 'engage';
    }

    if (signal.acceleration > 0.5) {
      return 'engage';
    }

    return 'wait';
  }

  /**
   * Met à jour les signaux de tendance
   */
  updateSignals(updates: Array<{ keyword: string; platform: string; metrics: any }>): void {
    for (const update of updates) {
      for (const [id, signal] of this.activeTrends.entries()) {
        if (signal.keyword === update.keyword && signal.platform === update.platform) {
          const updatedSignal = {
            ...signal,
            ...update.metrics,
            detectedAt: Date.now()
          };

          this.activeTrends.set(id, updatedSignal);

          // Mise à jour de l'historique
          const history = this.trendHistory.get(update.keyword) || [];
          history.push(updatedSignal);
          this.trendHistory.set(update.keyword, history);

          // Nouvelle prédiction
          this.predictTrend(updatedSignal);

          this.emit('trend:updated', { trendId: id, signal: updatedSignal });
        }
      }
    }
  }

  /**
   * Obtient les meilleures opportunités
   */
  getBestOpportunities(count: number = 5): TrendPrediction[] {
    const predictions = Array.from(this.predictions.values());
    
    // Filtrer les tendances actives avec action recommendée
    const opportunities = predictions.filter(p => 
      p.recommendedAction === 'engage' && p.confidence > 0.6
    );

    // Tri par confiance et potentiel
    opportunities.sort((a, b) => {
      const scoreA = a.confidence * a.peakVolume;
      const scoreB = b.confidence * b.peakVolume;
      return scoreB - scoreA;
    });

    return opportunities.slice(0, count);
  }

  /**
   * Surfe sur une tendance (action automatique)
   */
  async surfTrend(trendId: string, action: {
    type: 'post' | 'engage' | 'create';
    content?: any;
    targetPlatforms?: string[];
  }): Promise<boolean> {
    const signal = this.activeTrends.get(trendId);
    const prediction = this.predictions.get(trendId);

    if (!signal || !prediction) {
      throw new Error(`Tendance ${trendId} non trouvée`);
    }

    if (prediction.recommendedAction === 'avoid') {
      console.warn(`[TrendSurfer] Tendance ${signal.keyword} déconseillée`);
      return false;
    }

    console.log(`[TrendSurfer] Surf sur la tendance: ${signal.keyword}`);
    
    // Simulation de l'action
    await new Promise(resolve => setTimeout(resolve, 100));

    this.emit('trend:surfed', {
      trendId,
      action: action.type,
      keyword: signal.keyword
    });

    return true;
  }

  /**
   * Nettoie les tendances expirées
   */
  cleanupExpiredTrends(maxAge: number = 3600000): void {
    const now = Date.now();
    
    for (const [id, signal] of this.activeTrends.entries()) {
      if (now - signal.detectedAt > maxAge) {
        this.activeTrends.delete(id);
        this.emit('trend:expired', { trendId: id, keyword: signal.keyword });
      }
    }
  }

  /**
   * Statistiques des tendances
   */
  getStats(): object {
    const trends = Array.from(this.activeTrends.values());
    const predictions = Array.from(this.predictions.values());
    
    const engageCount = predictions.filter(p => p.recommendedAction === 'engage').length;
    const waitCount = predictions.filter(p => p.recommendedAction === 'wait').length;
    const avoidCount = predictions.filter(p => p.recommendedAction === 'avoid').length;

    return {
      activeTrends: trends.length,
      totalPredictions: predictions.length,
      avgConfidence: predictions.length > 0
        ? predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length
        : 0,
      recommendations: {
        engage: engageCount,
        wait: waitCount,
        avoid: avoidCount
      },
      topKeywords: trends.slice(0, 5).map(t => t.keyword)
    };
  }
}

export default TrendSurfer;
