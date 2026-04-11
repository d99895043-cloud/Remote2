/**
 * Circuit Builder - Constructeur de circuits Tor
 * Gère la création et la rotation des circuits anonymes
 */

interface TorCircuit {
  id: string;
  nodes: string[];
  createdAt: number;
  expiresAt: number;
  status: 'BUILDING' | 'ACTIVE' | 'EXPIRED' | 'FAILED';
  bytesTransferred: number;
}

interface TorNode {
  id: string;
  fingerprint: string;
  country: string;
  bandwidth: number;
  isGuard: boolean;
  isExit: boolean;
}

export class CircuitBuilder {
  private activeCircuits: Map<string, TorCircuit>;
  private nodePool: TorNode[];
  private circuitLifetime: number;
  private maxCircuits: number;

  constructor(maxCircuits: number = 10) {
    this.activeCircuits = new Map();
    this.nodePool = this.initializeNodePool();
    this.circuitLifetime = 10 * 60 * 1000; // 10 minutes
    this.maxCircuits = maxCircuits;
  }

  /**
   * Initialise un pool de nœuds Tor simulés
   */
  private initializeNodePool(): TorNode[] {
    const countries = ['US', 'DE', 'FR', 'NL', 'SE', 'CH', 'CA', 'JP'];
    const nodes: TorNode[] = [];

    for (let i = 0; i < 50; i++) {
      const isGuard = i < 10;
      const isExit = i >= 40;
      
      nodes.push({
        id: `node-${i}`,
        fingerprint: Buffer.from(`fp-${Date.now()}-${i}`).toString('hex').substr(0, 40),
        country: countries[i % countries.length],
        bandwidth: Math.floor(Math.random() * 10000) + 1000,
        isGuard,
        isExit,
      });
    }

    return nodes;
  }

  /**
   * Construit un nouveau circuit Tor
   */
  async buildCircuit(): Promise<TorCircuit> {
    if (this.activeCircuits.size >= this.maxCircuits) {
      await this.cleanupOldCircuits();
    }

    const guards = this.nodePool.filter(n => n.isGuard);
    const middles = this.nodePool.filter(n => !n.isGuard && !n.isExit);
    const exits = this.nodePool.filter(n => n.isExit);

    const guard = this.selectNode(guards);
    const middle = this.selectNode(middles, [guard.id]);
    const exit = this.selectNode(exits, [guard.id, middle.id]);

    const circuit: TorCircuit = {
      id: `circuit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      nodes: [guard.id, middle.id, exit.id],
      createdAt: Date.now(),
      expiresAt: Date.now() + this.circuitLifetime,
      status: 'ACTIVE',
      bytesTransferred: 0,
    };

    this.activeCircuits.set(circuit.id, circuit);
    return circuit;
  }

  /**
   * Sélectionne un nœud aléatoire en évitant les exclusions
   */
  private selectNode(nodes: TorNode[], excludeIds: string[] = []): TorNode {
    const available = nodes.filter(n => !excludeIds.includes(n.id));
    
    if (available.length === 0) {
      throw new Error('Aucun nœud disponible');
    }

    // Sélection pondérée par la bande passante
    const totalBandwidth = available.reduce((sum, n) => sum + n.bandwidth, 0);
    let random = Math.random() * totalBandwidth;

    for (const node of available) {
      random -= node.bandwidth;
      if (random <= 0) {
        return node;
      }
    }

    return available[available.length - 1];
  }

  /**
   * Nettoie les circuits expirés
   */
  private async cleanupOldCircuits(): Promise<void> {
    const now = Date.now();
    
    for (const [id, circuit] of this.activeCircuits.entries()) {
      if (circuit.expiresAt < now || circuit.status === 'FAILED') {
        this.activeCircuits.delete(id);
      }
    }
  }

  /**
   * Obtient un circuit actif
   */
  getCircuit(circuitId: string): TorCircuit | null {
    const circuit = this.activeCircuits.get(circuitId);
    
    if (!circuit) {
      return null;
    }

    if (circuit.expiresAt < Date.now()) {
      circuit.status = 'EXPIRED';
      return null;
    }

    return circuit;
  }

  /**
   * Met à jour le transfert de données
   */
  updateBytesTransfered(circuitId: string, bytes: number): void {
    const circuit = this.activeCircuits.get(circuitId);
    
    if (circuit && circuit.status === 'ACTIVE') {
      circuit.bytesTransferred += bytes;
    }
  }

  /**
   * Construit un circuit Tor optimisé pour une plateforme spécifique
   */
  async buildOptimizedCircuit(platform?: string): Promise<TorCircuit> {
    // Optimisation basée sur la plateforme cible
    const config = this.getPlatformConfig(platform);
    
    if (config.preferredCountries && config.preferredCountries.length > 0) {
      // Filtrer les nœuds par pays préférés
      const preferredNodes = this.nodePool.filter(n => 
        config.preferredCountries!.includes(n.country)
      );
      
      if (preferredNodes.length >= 3) {
        // Utiliser uniquement les nœuds préférés si disponibles
        const originalPool = this.nodePool;
        this.nodePool = preferredNodes;
        const circuit = await this.buildCircuit();
        this.nodePool = originalPool;
        return circuit;
      }
    }
    
    // Construction standard avec optimisation de bande passante
    return this.buildCircuit();
  }
  
  /**
   * Obtient la configuration optimale pour une plateforme
   */
  private getPlatformConfig(platform?: string): { preferredCountries?: string[]; minBandwidth?: number } {
    const configs: Record<string, { preferredCountries?: string[]; minBandwidth?: number }> = {
      'tiktok': { preferredCountries: ['US', 'DE', 'NL'], minBandwidth: 5000 },
      'instagram': { preferredCountries: ['US', 'FR', 'DE'], minBandwidth: 4000 },
      'facebook': { preferredCountries: ['US', 'CA', 'DE'], minBandwidth: 4000 },
      'twitter': { preferredCountries: ['US', 'JP', 'DE'], minBandwidth: 3000 },
      'linkedin': { preferredCountries: ['US', 'DE', 'CH'], minBandwidth: 5000 },
      'youtube': { preferredCountries: ['US', 'DE', 'JP'], minBandwidth: 8000 },
      'pinterest': { preferredCountries: ['US', 'FR', 'NL'], minBandwidth: 3000 },
      'snapchat': { preferredCountries: ['US', 'FR', 'SE'], minBandwidth: 3000 },
    };
    
    return platform ? (configs[platform.toLowerCase()] || {}) : {};
  }

  /**
   * Force la rotation d'un circuit
   */
  rotateCircuit(circuitId: string): Promise<TorCircuit> {
    const oldCircuit = this.activeCircuits.get(circuitId);
    
    if (oldCircuit) {
      oldCircuit.status = 'EXPIRED';
    }

    return this.buildCircuit();
  }

  /**
   * Rotation automatique basée sur le temps
   */
  autoRotate(intervalMs: number = 5 * 60 * 1000): NodeJS.Timeout {
    return setInterval(async () => {
      const now = Date.now();
      
      for (const [id, circuit] of this.activeCircuits.entries()) {
        if (now > circuit.createdAt + intervalMs) {
          await this.rotateCircuit(id);
        }
      }
    }, intervalMs / 2);
  }

  /**
   * Statistiques des circuits
   */
  getStats(): { 
    active: number; 
    totalBytes: number; 
    avgLifetime: number 
  } {
    const active = Array.from(this.activeCircuits.values()).filter(
      c => c.status === 'ACTIVE'
    );

    const totalBytes = active.reduce((sum, c) => sum + c.bytesTransferred, 0);
    const avgLifetime = active.length > 0
      ? active.reduce((sum, c) => sum + (c.expiresAt - c.createdAt), 0) / active.length
      : 0;

    return {
      active: active.length,
      totalBytes,
      avgLifetime,
    };
  }

  /**
   * Ferme tous les circuits
   */
  shutdown(): void {
    for (const circuit of this.activeCircuits.values()) {
      circuit.status = 'EXPIRED';
    }
    this.activeCircuits.clear();
  }
}
