/**
 * AETHOS SOCIAL CLOUD v6.0 - Negotiation Protocol
 * Protocole de négociation entre agents pour la coordination distribuée
 */

import { EventEmitter } from 'events';

export enum NegotiationState {
  INITIATED = 'initiated',
  PROPOSED = 'proposed',
  COUNTER_PROPOSED = 'counter_proposed',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  TIMEOUT = 'timeout'
}

export enum NegotiationType {
  RESOURCE_SHARING = 'resource_sharing',
  TASK_DELEGATION = 'task_delegation',
  PRIORITY_ADJUSTMENT = 'priority_adjustment',
  COLLISION_RESOLUTION = 'collision_resolution'
}

interface Proposal {
  id: string;
  type: NegotiationType;
  initiatorId: string;
  targetId: string;
  terms: Record<string, any>;
  timestamp: Date;
  expiresAt: Date;
}

interface CounterProposal extends Proposal {
  originalProposalId: string;
  counterTerms: Record<string, any>;
}

interface NegotiationResult {
  success: boolean;
  agreement?: Record<string, any>;
  reason?: string;
}

class NegotiationProtocol extends EventEmitter {
  private activeNegotiations: Map<string, Proposal | CounterProposal> = new Map();
  private negotiationHistory: Map<string, NegotiationResult[]> = new Map();
  private defaultTimeout: number = 30000; // 30 secondes

  constructor(options?: { defaultTimeout?: number }) {
    super();
    if (options?.defaultTimeout) {
      this.defaultTimeout = options.defaultTimeout;
    }
  }

  async initiate(
    initiatorId: string,
    targetId: string,
    type: NegotiationType,
    terms: Record<string, any>
  ): Promise<string> {
    const proposalId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const proposal: Proposal = {
      id: proposalId,
      type,
      initiatorId,
      targetId,
      terms,
      timestamp: new Date(),
      expiresAt: new Date(Date.now() + this.defaultTimeout)
    };

    this.activeNegotiations.set(proposalId, proposal);
    this.emit('negotiation:initiated', { proposal });

    console.log(`[NEGOTIATION] ${initiatorId} -> ${targetId}: ${type}`);
    
    return proposalId;
  }

  async propose(proposalId: string): Promise<NegotiationResult> {
    const proposal = this.activeNegotiations.get(proposalId);
    if (!proposal) {
      return { success: false, reason: 'Proposal not found' };
    }

    if (new Date() > proposal.expiresAt) {
      this.activeNegotiations.delete(proposalId);
      this.emit('negotiation:timeout', { proposalId });
      return { success: false, reason: 'Proposal expired' };
    }

    this.emit('negotiation:proposed', { proposal });
    
    // Attendre la réponse (simulée ici)
    return new Promise(resolve => {
      setTimeout(() => {
        // Simulation d'acceptation aléatoire
        const accepted = Math.random() > 0.3;
        const result: NegotiationResult = accepted 
          ? { success: true, agreement: proposal.terms }
          : { success: false, reason: 'Counter-party declined' };
        
        this.recordResult(proposalId, result);
        resolve(result);
      }, 1000 + Math.random() * 2000);
    });
  }

  async counterPropose(
    originalProposalId: string,
    counterTerms: Record<string, any>
  ): Promise<string> {
    const original = this.activeNegotiations.get(originalProposalId);
    if (!original || !('id' in original)) {
      throw new Error('Original proposal not found');
    }

    const counterProposal: CounterProposal = {
      ...original,
      id: `counter_${originalProposalId}`,
      originalProposalId,
      counterTerms,
      timestamp: new Date(),
      expiresAt: new Date(Date.now() + this.defaultTimeout)
    } as CounterProposal;

    this.activeNegotiations.set(counterProposal.id, counterProposal);
    this.emit('negotiation:counter_proposed', { counterProposal });

    return counterProposal.id;
  }

  async accept(proposalId: string): Promise<NegotiationResult> {
    const proposal = this.activeNegotiations.get(proposalId);
    if (!proposal) {
      return { success: false, reason: 'Proposal not found' };
    }

    this.activeNegotiations.delete(proposalId);
    
    const result: NegotiationResult = {
      success: true,
      agreement: 'counterTerms' in proposal ? proposal.counterTerms : proposal.terms
    };

    this.recordResult(proposalId, result);
    this.emit('negotiation:accepted', { proposalId, result });

    return result;
  }

  async reject(proposalId: string, reason?: string): Promise<NegotiationResult> {
    const proposal = this.activeNegotiations.get(proposalId);
    if (!proposal) {
      return { success: false, reason: 'Proposal not found' };
    }

    this.activeNegotiations.delete(proposalId);
    
    const result: NegotiationResult = {
      success: false,
      reason: reason || 'Rejected by counter-party'
    };

    this.recordResult(proposalId, result);
    this.emit('negotiation:rejected', { proposalId, result });

    return result;
  }

  private recordResult(proposalId: string, result: NegotiationResult): void {
    const history = this.negotiationHistory.get(proposalId) || [];
    history.push(result);
    this.negotiationHistory.set(proposalId, history);
  }

  getActiveNegotiations(): Array<{ id: string; type: NegotiationType; parties: [string, string] }> {
    return Array.from(this.activeNegotiations.values()).map(p => ({
      id: p.id,
      type: p.type,
      parties: [p.initiatorId, p.targetId]
    }));
  }

  getHistory(proposalId: string): NegotiationResult[] {
    return this.negotiationHistory.get(proposalId) || [];
  }

  async cleanupExpired(): Promise<number> {
    const now = new Date();
    let cleaned = 0;

    for (const [id, proposal] of this.activeNegotiations.entries()) {
      if (now > proposal.expiresAt) {
        this.activeNegotiations.delete(id);
        this.recordResult(id, { success: false, reason: 'Expired' });
        cleaned++;
      }
    }

    return cleaned;
  }
}

export default NegotiationProtocol;
