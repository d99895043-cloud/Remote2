/**
 * GlobalWaveGenerator - Synchronisation quantique des agents
 * Génère des ondes de tendances synchronisées à l'échelle mondiale
 * 
 * @module turbo-growth/quantum-sync
 */

import { EventEmitter } from 'events';
import { AgentProfile } from '../../types/global';

interface WaveParameters {
  frequency: number;
  amplitude: number;
  phase: number;
  coherence: number;
}

interface SynchronizedAction {
  agentId: string;
  action: string;
  timestamp: number;
  phaseOffset: number;
}

export class GlobalWaveGenerator extends EventEmitter {
  private waves: Map<string, WaveParameters>;
  private activeAgents: Map<string, AgentProfile>;
  private synchronizationInterval: NodeJS.Timeout | null;
  private waveFrequency: number;

  constructor(frequency: number = 1000) {
    super();
    this.waves = new Map();
    this.activeAgents = new Map();
    this.synchronizationInterval = null;
    this.waveFrequency = frequency;
  }

  /**
   * Initialise une nouvelle onde de tendance
   */
  async createWave(waveId: string, params: Partial<WaveParameters>): Promise<void> {
    const defaultParams: WaveParameters = {
      frequency: 0.1,
      amplitude: 1.0,
      phase: 0,
      coherence: 0.95
    };

    this.waves.set(waveId, { ...defaultParams, ...params });
    this.emit('wave:created', { waveId, params });
    
    console.log(`[GlobalWave] Onde créée: ${waveId}`);
  }

  /**
   * Enregistre un agent pour la synchronisation
   */
  registerAgent(agentId: string, profile: AgentProfile): void {
    this.activeAgents.set(agentId, profile);
    this.emit('agent:registered', { agentId });
  }

  /**
   * Calcule le déphasage optimal pour chaque agent
   */
  calculatePhaseOffset(agentId: string, waveId: string): number {
    const agent = this.activeAgents.get(agentId);
    const wave = this.waves.get(waveId);

    if (!agent || !wave) return 0;

    // Calcul basé sur la position géographique et le fuseau horaire
    const geoFactor = (agent.location?.latitude || 0) / 90;
    const timezoneFactor = (agent.location?.timezoneOffset || 0) / 24;
    
    return (geoFactor + timezoneFactor) * Math.PI * 2;
  }

  /**
   * Génère un plan d'action synchronisé
   */
  generateSynchronizedPlan(waveId: string): SynchronizedAction[] {
    const wave = this.waves.get(waveId);
    if (!wave) return [];

    const actions: SynchronizedAction[] = [];
    const baseTime = Date.now();

    for (const [agentId, profile] of this.activeAgents.entries()) {
      const phaseOffset = this.calculatePhaseOffset(agentId, waveId);
      const delay = (phaseOffset / (Math.PI * 2)) * this.waveFrequency;

      actions.push({
        agentId,
        action: profile.preferredAction || 'engage',
        timestamp: baseTime + delay,
        phaseOffset
      });
    }

    // Tri par timestamp pour une exécution ordonnée
    actions.sort((a, b) => a.timestamp - b.timestamp);

    return actions;
  }

  /**
   * Démarre la synchronisation en temps réel
   */
  startSynchronization(): void {
    if (this.synchronizationInterval) return;

    console.log('[GlobalWave] Démarrage de la synchronisation...');
    
    this.synchronizationInterval = setInterval(() => {
      for (const [waveId, wave] of this.waves.entries()) {
        const currentTime = Date.now() / 1000;
        const currentPhase = (currentTime * wave.frequency + wave.phase) % (Math.PI * 2);
        
        // Mise à jour de la phase
        wave.phase = currentPhase;
        
        // Émission d'un pulse de synchronisation
        this.emit('wave:pulse', {
          waveId,
          phase: currentPhase,
          amplitude: wave.amplitude * Math.sin(currentPhase),
          coherence: wave.coherence
        });
      }
    }, 100);

    this.emit('sync:started');
  }

  /**
   * Arrête la synchronisation
   */
  stopSynchronization(): void {
    if (this.synchronizationInterval) {
      clearInterval(this.synchronizationInterval);
      this.synchronizationInterval = null;
      this.emit('sync:stopped');
      console.log('[GlobalWave] Synchronisation arrêtée');
    }
  }

  /**
   * Ajuste dynamiquement les paramètres de l'onde
   */
  adjustWaveParameters(waveId: string, adjustments: Partial<WaveParameters>): void {
    const wave = this.waves.get(waveId);
    if (!wave) return;

    Object.assign(wave, adjustments);
    this.waves.set(waveId, wave);
    
    this.emit('wave:adjusted', { waveId, adjustments });
  }

  /**
   * Calcule le niveau de cohérence globale
   */
  calculateGlobalCoherence(): number {
    if (this.waves.size === 0) return 0;

    let totalCoherence = 0;
    for (const wave of this.waves.values()) {
      totalCoherence += wave.coherence;
    }

    return totalCoherence / this.waves.size;
  }

  /**
   * Exporte l'état actuel pour débogage
   */
  exportState(): object {
    return {
      waves: Array.from(this.waves.entries()),
      activeAgentsCount: this.activeAgents.size,
      globalCoherence: this.calculateGlobalCoherence(),
      isRunning: this.synchronizationInterval !== null
    };
  }
}

export default GlobalWaveGenerator;
