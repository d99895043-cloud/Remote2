/**
 * Modules v6 - Neuro Immune: Reputation Health
 * Surveillance de la santé de réputation des noeuds
 */

export interface ReputationScore {
  nodeId: string;
  score: number;
  history: number[];
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
}

export class ReputationHealth {
  private scores: Map<string, ReputationScore>;

  constructor() {
    this.scores = new Map();
  }

  track(nodeId: string, newScore: number): ReputationScore {
    let score = this.scores.get(nodeId);
    
    if (!score) {
      score = { nodeId, score: newScore, history: [], trend: 'STABLE' };
    }
    
    score.history.push(newScore);
    if (score.history.length > 10) score.history.shift();
    
    score.score = newScore;
    score.trend = this.calculateTrend(score.history);
    
    this.scores.set(nodeId, score);
    return score;
  }

  private calculateTrend(history: number[]): ReputationScore['trend'] {
    if (history.length < 3) return 'STABLE';
    const recent = history.slice(-3);
    const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const prevAvg = history.slice(0, -3).reduce((a, b) => a + b, 0) / (history.length - 3 || 1);
    
    if (avg > prevAvg * 1.1) return 'IMPROVING';
    if (avg < prevAvg * 0.9) return 'DECLINING';
    return 'STABLE';
  }

  getHealthyNodes(threshold: number = 70): string[] {
    return Array.from(this.scores.entries())
      .filter(([_, s]) => s.score >= threshold)
      .map(([id]) => id);
  }

  getAtRiskNodes(threshold: number = 50): string[] {
    return Array.from(this.scores.entries())
      .filter(([_, s]) => s.score < threshold)
      .map(([id]) => id);
  }
}
