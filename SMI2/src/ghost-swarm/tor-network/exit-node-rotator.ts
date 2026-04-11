/**
 * Exit Node Rotator - Rotation des noeuds de sortie Tor
 * Optimise l'anonymat en changeant régulièrement les noeuds de sortie
 */

import { BridgeNode } from './bridge-manager';

export interface ExitNode extends BridgeNode {
  exitPolicy: string[];
  supportedProtocols: string[];
  bandwidthLimit: number;
  isGuard: boolean;
}

export interface RotationStrategy {
  type: 'time-based' | 'traffic-based' | 'random';
  interval?: number;
  trafficThreshold?: number;
}

export class ExitNodeRotator {
  private exitNodes: Map<string, ExitNode>;
  private currentNode: ExitNode | null;
  private rotationCount: number;
  private lastRotation: number;
  private trafficVolume: number;

  constructor() {
    this.exitNodes = new Map();
    this.currentNode = null;
    this.rotationCount = 0;
    this.lastRotation = 0;
    this.trafficVolume = 0;
    this.initializeExitNodes();
  }

  private initializeExitNodes(): void {
    // Initialisation avec des noeuds de sortie simulés
    const exitNodeConfigs = [
      { address: 'exit1.torproject.org', port: 9001, country: 'DE', bandwidth: 50000 },
      { address: 'exit2.torproject.org', port: 9001, country: 'NL', bandwidth: 75000 },
      { address: 'exit3.torproject.org', port: 9001, country: 'FR', bandwidth: 30000 },
      { address: 'exit4.torproject.org', port: 9001, country: 'US', bandwidth: 100000 },
      { address: 'exit5.torproject.org', port: 9001, country: 'CA', bandwidth: 60000 },
    ];

    exitNodeConfigs.forEach((config, idx) => {
      const node: ExitNode = {
        id: `exit-${idx}`,
        ...config,
        protocol: 'obfs4',
        latency: Math.random() * 150 + 80,
        reliability: 0.75 + Math.random() * 0.2,
        lastTested: Date.now(),
        exitPolicy: ['accept http:*', 'accept https:*', 'reject *:*'],
        supportedProtocols: ['http', 'https'],
        bandwidthLimit: config.bandwidth,
        isGuard: idx < 2
      };
      this.exitNodes.set(node.id, node);
    });
  }

  /**
   * Sélectionne un nouveau noeud de sortie optimal
   */
  selectOptimalExitNode(requirements?: { 
    minBandwidth?: number; 
    preferredCountry?: string;
    avoidCountries?: string[];
  }): ExitNode | null {
    const candidates = Array.from(this.exitNodes.values()).filter(node => {
      if (requirements?.minBandwidth && node.bandwidthLimit < requirements.minBandwidth) return false;
      if (requirements?.preferredCountry && node.country !== requirements.preferredCountry) return false;
      if (requirements?.avoidCountries?.includes(node.country)) return false;
      if (node.reliability < 0.7) return false;
      return true;
    });

    if (candidates.length === 0) return null;

    // Score basé sur bande passante, latence et fiabilité
    return candidates.reduce((best, current) => {
      const bestScore = this.calculateNodeScore(best);
      const currentScore = this.calculateNodeScore(current);
      return currentScore > bestScore ? current : best;
    });
  }

  private calculateNodeScore(node: ExitNode): number {
    const bandwidthScore = (node.bandwidthLimit / 100000) * 0.4;
    const latencyScore = (1 - node.latency / 300) * 0.3;
    const reliabilityScore = node.reliability * 0.3;
    return bandwidthScore + latencyScore + reliabilityScore;
  }

  /**
   * Effectue une rotation vers un nouveau noeud
   */
  async rotate(strategy?: RotationStrategy): Promise<{ success: boolean; newNode: ExitNode | null }> {
    const newNode = this.selectOptimalExitNode();
    
    if (!newNode) {
      return { success: false, newNode: null };
    }

    // Simulation du processus de rotation
    await this.performRotation(newNode);

    this.currentNode = newNode;
    this.rotationCount++;
    this.lastRotation = Date.now();
    this.trafficVolume = 0;

    return { success: true, newNode };
  }

  private async performRotation(node: ExitNode): Promise<void> {
    // Simulation du délai de rotation
    const rotationDelay = 100 + Math.random() * 200;
    await new Promise(resolve => setTimeout(resolve, rotationDelay));
  }

  /**
   * Vérifie si une rotation est nécessaire selon la stratégie
   */
  shouldRotate(strategy: RotationStrategy): boolean {
    switch (strategy.type) {
      case 'time-based':
        const elapsed = Date.now() - this.lastRotation;
        return elapsed >= (strategy.interval || 600000);
      
      case 'traffic-based':
        return this.trafficVolume >= (strategy.trafficThreshold || 1000000);
      
      case 'random':
        return Math.random() < 0.1; // 10% de chance à chaque vérification
      
      default:
        return false;
    }
  }

  /**
   * Met à jour le volume de trafic pour la stratégie traffic-based
   */
  updateTrafficVolume(bytes: number): void {
    this.trafficVolume += bytes;
  }

  /**
   * Retourne le noeud de sortie actuel
   */
  getCurrentNode(): ExitNode | null {
    return this.currentNode;
  }

  /**
   * Statistiques de rotation
   */
  getRotationStats(): {
    totalRotations: number;
    avgRotationInterval: number;
    currentNodeUptime: number;
    availableNodes: number;
  } {
    const now = Date.now();
    const currentNodeUptime = this.currentNode ? now - this.lastRotation : 0;
    
    return {
      totalRotations: this.rotationCount,
      avgRotationInterval: this.rotationCount > 0 ? (now - this.lastRotation) / this.rotationCount : 0,
      currentNodeUptime,
      availableNodes: this.exitNodes.size
    };
  }

  /**
   * Teste la connectivité d'un noeud de sortie
   */
  async testExitNode(nodeId: string): Promise<{ success: boolean; metrics: any }> {
    const node = this.exitNodes.get(nodeId);
    if (!node) throw new Error(`Exit node ${nodeId} not found`);

    // Simulation de test
    const testMetrics = {
      latency: node.latency * (0.9 + Math.random() * 0.2),
      bandwidth: node.bandwidthLimit * (0.8 + Math.random() * 0.3),
      packetLoss: Math.random() * 0.05,
      dnsLeak: false,
      webrtcLeak: false
    };

    const success = testMetrics.packetLoss < 0.03 && !testMetrics.dnsLeak;

    if (success) {
      node.reliability = Math.min(node.reliability + 0.01, 1.0);
    } else {
      node.reliability = Math.max(node.reliability - 0.05, 0.0);
    }
    node.lastTested = Date.now();

    this.exitNodes.set(nodeId, node);
    return { success, metrics: testMetrics };
  }

  /**
   * Retire un noeud défaillant du pool
   */
  removeNode(nodeId: string): boolean {
    const result = this.exitNodes.delete(nodeId);
    if (this.currentNode?.id === nodeId) {
      this.currentNode = null;
    }
    return result;
  }
}
