/**
 * Data Mesh - Real-Time Aggregator
 * Agrégation de données en temps réel pour analytics
 */

export interface DataPoint {
  timestamp: number;
  metric: string;
  value: number;
  source: string;
}

export interface AggregatedMetric {
  metric: string;
  avg: number;
  min: number;
  max: number;
  count: number;
  windowMs: number;
}

export class RealTimeAggregator {
  private dataPoints: Map<string, DataPoint[]>;
  private readonly maxWindowSize: number;

  constructor(windowSize: number = 1000) {
    this.dataPoints = new Map();
    this.maxWindowSize = windowSize;
  }

  addDataPoint(point: DataPoint): void {
    let points = this.dataPoints.get(point.metric);
    
    if (!points) {
      points = [];
      this.dataPoints.set(point.metric, points);
    }

    points.push(point);

    // Garder seulement les dernières données dans la fenêtre
    if (points.length > this.maxWindowSize) {
      points.shift();
    }
  }

  aggregate(metric: string, windowMs: number = 60000): AggregatedMetric | null {
    const points = this.dataPoints.get(metric);
    
    if (!points || points.length === 0) {
      return null;
    }

    const now = Date.now();
    const windowStart = now - windowMs;
    const filtered = points.filter(p => p.timestamp >= windowStart);

    if (filtered.length === 0) {
      return null;
    }

    const values = filtered.map(p => p.value);
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      metric,
      avg: sum / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length,
      windowMs
    };
  }

  getAllMetrics(windowMs: number = 60000): AggregatedMetric[] {
    const metrics: AggregatedMetric[] = [];
    
    for (const [metric] of this.dataPoints.entries()) {
      const agg = this.aggregate(metric, windowMs);
      if (agg) {
        metrics.push(agg);
      }
    }

    return metrics;
  }

  getTrend(metric: string, windowMs: number = 300000): 'UP' | 'DOWN' | 'STABLE' {
    const points = this.dataPoints.get(metric);
    
    if (!points || points.length < 10) {
      return 'STABLE';
    }

    const recent = points.slice(-10);
    const older = points.slice(-20, -10);

    if (older.length === 0) return 'STABLE';

    const recentAvg = recent.reduce((sum, p) => sum + p.value, 0) / recent.length;
    const olderAvg = older.reduce((sum, p) => sum + p.value, 0) / older.length;

    const change = (recentAvg - olderAvg) / olderAvg;

    if (change > 0.1) return 'UP';
    if (change < -0.1) return 'DOWN';
    return 'STABLE';
  }
}
