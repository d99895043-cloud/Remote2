/**
 * Phase Locked Loop - Synchronisation quantique des actions
 * Assure la cohérence temporelle des opérations multi-plateformes
 */

export interface PhaseState {
  phase: number;
  frequency: number;
  amplitude: number;
  locked: boolean;
  drift: number;
}

export interface SyncTarget {
  id: string;
  platform: string;
  targetPhase: number;
  tolerance: number;
}

export class PhaseLockedLoop {
  private currentState: PhaseState;
  private syncTargets: Map<string, SyncTarget>;
  private lockHistory: { timestamp: number; success: boolean }[];
  private referenceFrequency: number;

  constructor(referenceFreq: number = 1.0) {
    this.referenceFrequency = referenceFreq;
    this.currentState = {
      phase: 0,
      frequency: referenceFreq,
      amplitude: 1.0,
      locked: false,
      drift: 0
    };
    this.syncTargets = new Map();
    this.lockHistory = [];
  }

  /**
   * Ajoute une cible de synchronisation
   */
  addTarget(target: SyncTarget): void {
    this.syncTargets.set(target.id, target);
  }

  /**
   * Met à jour l'état de phase
   */
  update(deltaTime: number): PhaseState {
    // Calcul de la nouvelle phase
    const phaseIncrement = this.currentState.frequency * deltaTime * 2 * Math.PI;
    this.currentState.phase = (this.currentState.phase + phaseIncrement) % (2 * Math.PI);

    // Vérification du verrouillage avec les cibles
    this.checkLockStatus();

    // Correction de dérive
    this.correctDrift();

    return { ...this.currentState };
  }

  private checkLockStatus(): void {
    if (this.syncTargets.size === 0) {
      this.currentState.locked = false;
      return;
    }

    let allLocked = true;
    for (const target of this.syncTargets.values()) {
      const phaseDiff = this.getPhaseDifference(this.currentState.phase, target.targetPhase);
      if (Math.abs(phaseDiff) > target.tolerance) {
        allLocked = false;
        break;
      }
    }

    const wasLocked = this.currentState.locked;
    this.currentState.locked = allLocked;

    if (wasLocked !== allLocked) {
      this.lockHistory.push({
        timestamp: Date.now(),
        success: allLocked
      });
    }
  }

  private getPhaseDifference(phase1: number, phase2: number): number {
    let diff = phase1 - phase2;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    return diff;
  }

  private correctDrift(): void {
    if (!this.currentState.locked) {
      // Ajustement progressif vers la fréquence de référence
      const freqError = this.referenceFrequency - this.currentState.frequency;
      this.currentState.frequency += freqError * 0.01;
      this.currentState.drift = freqError;
    } else {
      this.currentState.drift = 0;
    }
  }

  /**
   * Verrouille la phase sur une cible spécifique
   */
  async lockToTarget(targetId: string, maxAttempts: number = 10): Promise<boolean> {
    const target = this.syncTargets.get(targetId);
    if (!target) return false;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const phaseDiff = this.getPhaseDifference(this.currentState.phase, target.targetPhase);
      
      if (Math.abs(phaseDiff) < target.tolerance) {
        this.currentState.locked = true;
        return true;
      }

      // Ajustement de phase
      const correction = phaseDiff * 0.1;
      this.currentState.phase = (this.currentState.phase - correction + 2 * Math.PI) % (2 * Math.PI);
      
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    return false;
  }

  /**
   * Synchronise multiple plateformes
   */
  async synchronizePlatforms(platforms: string[], timingWindow: number = 100): Promise<{
    success: boolean;
    actualWindow: number;
    syncedPlatforms: string[]
  }> {
    const targets: SyncTarget[] = platforms.map((platform, idx) => ({
      id: platform,
      platform,
      targetPhase: (idx / platforms.length) * 2 * Math.PI,
      tolerance: 0.1
    }));

    targets.forEach(t => this.addTarget(t));

    // Tentative de synchronisation
    const syncPromises = platforms.map(p => this.lockToTarget(p));
    const results = await Promise.all(syncPromises);

    const syncedPlatforms = platforms.filter((_, idx) => results[idx]);
    const actualWindow = this.calculateSyncWindow(syncedPlatforms);

    return {
      success: syncedPlatforms.length === platforms.length,
      actualWindow,
      syncedPlatforms
    };
  }

  private calculateSyncWindow(platforms: string[]): number {
    if (platforms.length < 2) return 0;
    
    // Simulation de fenêtre de synchronisation
    return 50 + Math.random() * timingWindow;
  }

  /**
   * Réinitialise l'état de phase
   */
  reset(initialPhase?: number): void {
    this.currentState = {
      phase: initialPhase || 0,
      frequency: this.referenceFrequency,
      amplitude: 1.0,
      locked: false,
      drift: 0
    };
  }

  /**
   * Retourne les statistiques de verrouillage
   */
  getLockStats(): {
    currentLockStatus: boolean;
    totalAttempts: number;
    successfulLocks: number;
    lockRate: number;
    avgDrift: number;
  } {
    const successfulLocks = this.lockHistory.filter(h => h.success).length;
    const totalAttempts = this.lockHistory.length;

    return {
      currentLockStatus: this.currentState.locked,
      totalAttempts,
      successfulLocks,
      lockRate: totalAttempts > 0 ? successfulLocks / totalAttempts : 0,
      avgDrift: Math.abs(this.currentState.drift)
    };
  }

  /**
   * Définit la fréquence de référence
   */
  setReferenceFrequency(freq: number): void {
    this.referenceFrequency = freq;
    if (this.currentState.locked) {
      this.currentState.frequency = freq;
    }
  }

  /**
   * Modifie l'amplitude du signal
   */
  setAmplitude(amplitude: number): void {
    this.currentState.amplitude = Math.max(0, Math.min(1, amplitude));
  }
}
