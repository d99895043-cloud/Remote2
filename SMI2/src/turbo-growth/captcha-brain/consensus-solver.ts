/**
 * ConsensusSolver - Résolution de CAPTCHA par intelligence collective
 * Utilise la sagesse des essaims pour résoudre les défis complexes
 * 
 * @module turbo-growth/captcha-brain
 */

import { EventEmitter } from 'events';

export interface CaptchaChallenge {
  id: string;
  type: 'image' | 'text' | 'logic' | 'puzzle';
  difficulty: number;
  data: any;
  timeout: number;
}

export interface SolverVote {
  solverId: string;
  answer: any;
  confidence: number;
  responseTime: number;
}

export interface ConsensusResult {
  challengeId: string;
  answer: any;
  confidence: number;
  votesCount: number;
  resolutionTime: number;
}

export class ConsensusSolver extends EventEmitter {
  private activeChallenges: Map<string, CaptchaChallenge>;
  private solvers: Map<string, any>;
  private votes: Map<string, SolverVote[]>;
  private minVotesForConsensus: number;

  constructor(minVotes: number = 5) {
    super();
    this.activeChallenges = new Map();
    this.solvers = new Map();
    this.votes = new Map();
    this.minVotesForConsensus = minVotes;
  }

  /**
   * Enregistre un nouveau solveur dans le réseau
   */
  registerSolver(solverId: string, capabilities: any): void {
    this.solvers.set(solverId, capabilities);
    this.emit('solver:registered', { solverId });
    console.log(`[ConsensusSolver] Solveur enregistré: ${solverId}`);
  }

  /**
   * Soumet un nouveau défi CAPTCHA à résoudre
   */
  async submitChallenge(challenge: CaptchaChallenge): Promise<string> {
    this.activeChallenges.set(challenge.id, challenge);
    this.votes.set(challenge.id, []);

    // Broadcast aux solveurs disponibles
    this.broadcastChallenge(challenge);

    // Timeout pour la résolution
    setTimeout(() => {
      this.forceConsensus(challenge.id);
    }, challenge.timeout);

    this.emit('challenge:submitted', { challengeId: challenge.id });
    return challenge.id;
  }

  /**
   * Broadcast le défi à tous les solveurs pertinents
   */
  private broadcastChallenge(challenge: CaptchaChallenge): void {
    for (const [solverId, capabilities] of this.solvers.entries()) {
      if (this.isSolverCapable(capabilities, challenge.type)) {
        this.notifySolver(solverId, challenge);
      }
    }
  }

  private isSolverCapable(capabilities: any, type: string): boolean {
    return capabilities.types?.includes(type) || capabilities.allTypes === true;
  }

  private notifySolver(solverId: string, challenge: CaptchaChallenge): void {
    // Simulation d'envoi asynchrone
    setImmediate(() => {
      this.emit('solver:notified', { solverId, challengeId: challenge.id });
    });
  }

  /**
   * Reçoit un vote d'un solveur
   */
  receiveVote(challengeId: string, vote: SolverVote): void {
    const challenge = this.activeChallenges.get(challengeId);
    if (!challenge) return;

    const challengeVotes = this.votes.get(challengeId) || [];
    challengeVotes.push(vote);
    this.votes.set(challengeId, challengeVotes);

    this.emit('vote:received', { challengeId, solverId: vote.solverId });

    // Vérifie si le consensus est atteint
    if (challengeVotes.length >= this.minVotesForConsensus) {
      this.calculateConsensus(challengeId);
    }
  }

  /**
   * Calcule le consensus à partir des votes
   */
  private calculateConsensus(challengeId: string): ConsensusResult | null {
    const challenge = this.activeChallenges.get(challengeId);
    const challengeVotes = this.votes.get(challengeId);

    if (!challenge || !challengeVotes || challengeVotes.length < this.minVotesForConsensus) {
      return null;
    }

    // Regroupement des votes similaires
    const answerGroups: Map<string, { votes: SolverVote[]; totalConfidence: number }> = new Map();

    for (const vote of challengeVotes) {
      const answerKey = JSON.stringify(vote.answer);
      const group = answerGroups.get(answerKey) || { votes: [], totalConfidence: 0 };
      group.votes.push(vote);
      group.totalConfidence += vote.confidence;
      answerGroups.set(answerKey, group);
    }

    // Sélection de la réponse avec la meilleure confiance pondérée
    let bestAnswer: { key: string; group: any } | null = null;
    let bestScore = 0;

    for (const [key, group] of answerGroups.entries()) {
      const avgConfidence = group.totalConfidence / group.votes.length;
      const voteWeight = group.votes.length / challengeVotes.length;
      const score = avgConfidence * voteWeight;

      if (score > bestScore) {
        bestScore = score;
        bestAnswer = { key, group };
      }
    }

    if (!bestAnswer) return null;

    const resolutionTime = Date.now() - challenge.data.submittedAt;
    
    const result: ConsensusResult = {
      challengeId,
      answer: JSON.parse(bestAnswer.key),
      confidence: bestScore,
      votesCount: bestAnswer.group.votes.length,
      resolutionTime
    };

    this.resolveChallenge(challengeId, result);
    return result;
  }

  /**
   * Force le consensus même avec moins de votes (timeout)
   */
  private forceConsensus(challengeId: string): void {
    const challengeVotes = this.votes.get(challengeId);
    
    if (challengeVotes && challengeVotes.length > 0) {
      // Prend le vote avec la plus haute confiance
      const bestVote = challengeVotes.reduce((best, current) => 
        current.confidence > best.confidence ? current : best
      );

      const result: ConsensusResult = {
        challengeId,
        answer: bestVote.answer,
        confidence: bestVote.confidence * 0.7, // Pénalité pour moins de votes
        votesCount: challengeVotes.length,
        resolutionTime: Date.now() - this.activeChallenges.get(challengeId)?.data.submittedAt || 0
      };

      this.resolveChallenge(challengeId, result);
    } else {
      this.emit('challenge:failed', { challengeId, reason: 'no_votes' });
      this.cleanupChallenge(challengeId);
    }
  }

  /**
   * Résout le défi et émet le résultat
   */
  private resolveChallenge(challengeId: string, result: ConsensusResult): void {
    this.emit('consensus:reached', result);
    console.log(`[ConsensusSolver] Consensus atteint pour ${challengeId}:`, result);
    this.cleanupChallenge(challengeId);
  }

  /**
   * Nettoie les données du défi résolu
   */
  private cleanupChallenge(challengeId: string): void {
    this.activeChallenges.delete(challengeId);
    this.votes.delete(challengeId);
  }

  /**
   * Statistiques de performance
   */
  getStats(): object {
    const totalVotes = Array.from(this.votes.values()).reduce((sum, votes) => sum + votes.length, 0);
    
    return {
      activeChallenges: this.activeChallenges.size,
      registeredSolvers: this.solvers.size,
      pendingVotes: totalVotes,
      averageVotesPerChallenge: this.activeChallenges.size > 0 ? totalVotes / this.activeChallenges.size : 0
    };
  }
}

export default ConsensusSolver;
