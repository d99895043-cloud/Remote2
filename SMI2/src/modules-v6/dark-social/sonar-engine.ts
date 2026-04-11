/**
 * SonarEngine - Moteur de Détection Dark Social
 * Scanne les canaux privés et fermés
 */

import { Signal, Channel } from '../../types/global';

export interface DarkSocialMetrics {
  privateShares: number;
  messagingApps: Record<string, number>;
  emailForwards: number;
  detectionConfidence: number;
}

export class SonarEngine {
  private signals: Signal[] = [];
  private channels: Map<string, Channel> = new Map();

  async scan(): Promise<DarkSocialMetrics> {
    console.log('[SonarEngine] Scan dark social en cours...');
    
    const metrics: DarkSocialMetrics = {
      privateShares: 0,
      messagingApps: {
        whatsapp: 0,
        telegram: 0,
        signal: 0,
        discord: 0,
        slack: 0
      },
      emailForwards: 0,
      detectionConfidence: 0
    };

    // Simulation de détection
    for (const app of Object.keys(metrics.messagingApps)) {
      metrics.messagingApps[app] = Math.floor(Math.random() * 1000);
      metrics.privateShares += metrics.messagingApps[app];
    }

    metrics.emailForwards = Math.floor(Math.random() * 500);
    metrics.detectionConfidence = 0.6 + Math.random() * 0.35;

    this.signals.push({
      id: crypto.randomUUID(),
      type: 'dark_social',
      timestamp: Date.now(),
      strength: metrics.detectionConfidence
    });

    return metrics;
  }

  registerChannel(channel: Channel): void {
    this.channels.set(channel.id, channel);
    console.log(`[SonarEngine] Canal enregistré: ${channel.name}`);
  }

  getSignals(): Signal[] {
    return this.signals;
  }

  detectViralPatterns(): string[] {
    const patterns: string[] = [];
    
    if (this.signals.length > 10) {
      patterns.push('Propagation rapide détectée');
    }
    
    const recentSignals = this.signals.filter(
      s => Date.now() - s.timestamp < 3600000
    );
    
    if (recentSignals.length > 5) {
      patterns.push('Pic d\'activité horaire');
    }

    return patterns;
  }
}
