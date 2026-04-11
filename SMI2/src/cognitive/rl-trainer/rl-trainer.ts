/**
 * RLTrainer - Auto-Évolution par Reinforcement Learning
 * Version 7.0 "OMNIPOTENCE"
 * 
 * Entraînement continu des agents via PPO (Proximal Policy Optimization)
 * pour une adaptation autonome aux changements de plateformes.
 */

import { AgentProfile, EngagementMetrics } from '../../types/global';

export interface RLState {
  agentId: string;
  platform: string;
  actionHistory: string[];
  engagementScore: number;
  riskLevel: number;
}

export interface RLAction {
  type: 'POST' | 'ENGAGE' | 'WAIT' | 'EVOLVE' | 'ROTATE';
  parameters: Record<string, any>;
}

export interface RLReward {
  immediate: number;
  delayed: number;
  total: number;
  breakdown: {
    engagement: number;
    growth: number;
    safety: number;
    efficiency: number;
  };
}

export interface PolicyNetwork {
  weights: Float32Array;
  biases: Float32Array;
  version: number;
}

export class RLTrainer {
  private policyNetwork: PolicyNetwork;
  private valueNetwork: PolicyNetwork;
  private experienceBuffer: Array<{
    state: RLState;
    action: RLAction;
    reward: RLReward;
    nextState: RLState;
  }> = [];
  private learningRate: number = 0.001;
  private gamma: number = 0.99; // Discount factor
  private epsilon: number = 0.1; // PPO clip parameter
  private trainingSteps: number = 0;

  constructor() {
    // Initialisation des réseaux de neurones
    this.policyNetwork = {
      weights: new Float32Array(256),
      biases: new Float32Array(64),
      version: 1,
    };
    
    this.valueNetwork = {
      weights: new Float32Array(256),
      biases: new Float32Array(64),
      version: 1,
    };

    // Initialisation aléatoire des poids
    this.initializeWeights();
  }

  /**
   * Initialise les poids des réseaux
   */
  private initializeWeights(): void {
    for (let i = 0; i < this.policyNetwork.weights.length; i++) {
      this.policyNetwork.weights[i] = (Math.random() - 0.5) * 0.1;
      this.valueNetwork.weights[i] = (Math.random() - 0.5) * 0.1;
    }
  }

  /**
   * Sélectionne une action basée sur la politique actuelle
   */
  selectAction(state: RLState): RLAction {
    const actionProbabilities = this.forwardPass(state, this.policyNetwork);
    
    // Exploration vs Exploitation
    if (Math.random() < this.epsilon) {
      // Exploration: action aléatoire
      return this.getRandomAction();
    } else {
      // Exploitation: meilleure action selon la politique
      return this.getActionFromProbabilities(actionProbabilities);
    }
  }

  /**
   * Enregistre une expérience pour l'entraînement
   */
  storeExperience(state: RLState, action: RLAction, reward: RLReward, nextState: RLState): void {
    this.experienceBuffer.push({ state, action, reward, nextState });
    
    // Limite la taille du buffer
    if (this.experienceBuffer.length > 10000) {
      this.experienceBuffer.shift();
    }
  }

  /**
   * Entraîne le modèle avec PPO
   */
  async train(batchSize: number = 64): Promise<{ loss: number; accuracy: number }> {
    if (this.experienceBuffer.length < batchSize) {
      return { loss: 0, accuracy: 0 };
    }

    // Échantillonnage d'un batch
    const batch = this.experienceBuffer
      .sort(() => Math.random() - 0.5)
      .slice(0, batchSize);

    let totalLoss = 0;
    let correctPredictions = 0;

    // Calcul des avantages (Advantage Function)
    const advantages = batch.map(exp => {
      const value = this.estimateValue(exp.state);
      const nextValue = this.estimateValue(exp.nextState);
      const tdTarget = exp.reward.total + this.gamma * nextValue;
      return tdTarget - value;
    });

    // Mise à jour de la politique (PPO Update)
    for (let i = 0; i < 3; i++) { // 3 epochs d'entraînement
      for (const [index, exp] of batch.entries()) {
        const oldLogProb = this.getLogProbability(exp.state, exp.action);
        const newLogProb = this.getLogProbability(exp.state, exp.action);
        
        const ratio = Math.exp(newLogProb - oldLogProb);
        const advantage = advantages[index];
        
        // PPO Clip Loss
        const clippedRatio = Math.max(1 - this.epsilon, Math.min(1 + this.epsilon, ratio));
        const policyLoss = -Math.min(ratio * advantage, clippedRatio * advantage);
        
        // Mise à jour des poids (simplifiée)
        this.updateWeights(policyLoss * this.learningRate);
        
        totalLoss += policyLoss;
        
        // Vérification de la prédiction
        const predictedAction = this.selectAction(exp.state);
        if (predictedAction.type === exp.action.type) {
          correctPredictions++;
        }
      }
    }

    this.trainingSteps++;
    
    // Decay de l'epsilon pour réduire l'exploration au fil du temps
    this.epsilon = Math.max(0.01, this.epsilon * 0.995);

    return {
      loss: totalLoss / batch.length,
      accuracy: correctPredictions / batch.length,
    };
  }

  /**
   * Estime la valeur d'un état
   */
  private estimateValue(state: RLState): number {
    return this.forwardPass(state, this.valueNetwork)[0];
  }

  /**
   * Forward pass dans le réseau de neurones
   */
  private forwardPass(state: RLState, network: PolicyNetwork): number[] {
    // Encodage de l'état
    const inputVector = this.encodeState(state);
    
    // Couche cachée (simplifiée)
    const hidden = new Float32Array(64);
    for (let i = 0; i < 64; i++) {
      let sum = network.biases[i];
      for (let j = 0; j < Math.min(inputVector.length, 256); j++) {
        sum += inputVector[j] * network.weights[i * 4 + (j % 4)];
      }
      hidden[i] = Math.max(0, sum); // ReLU
    }
    
    // Couche de sortie
    const outputCount = 5; // 5 actions possibles
    const output = new Float32Array(outputCount);
    for (let i = 0; i < outputCount; i++) {
      let sum = 0;
      for (let j = 0; j < 64; j++) {
        sum += hidden[j] * (network.weights[(i * 16 + j) % 256] * 0.01);
      }
      output[i] = sum;
    }
    
    // Softmax
    return this.softmax(output);
  }

  /**
   * Encode l'état en vecteur numérique
   */
  private encodeState(state: RLState): number[] {
    const platformMap: Record<string, number> = {
      'tiktok': 0.1, 'instagram': 0.2, 'twitter': 0.3, 'facebook': 0.4,
      'linkedin': 0.5, 'youtube': 0.6, 'pinterest': 0.7, 'snapchat': 0.8,
    };
    
    return [
      platformMap[state.platform] || 0,
      state.engagementScore / 100,
      state.riskLevel / 10,
      state.actionHistory.length / 100,
      ...state.actionHistory.slice(-10).map((_, i) => i / 10),
    ];
  }

  /**
   * Applique la fonction softmax
   */
  private softmax(logits: Float32Array): number[] {
    const maxLogit = Math.max(...logits);
    const expScores = logits.map(l => Math.exp(l - maxLogit));
    const sumExp = expScores.reduce((a, b) => a + b, 0);
    return expScores.map(e => e / sumExp);
  }

  /**
   * Obtient une action aléatoire
   */
  private getRandomAction(): RLAction {
    const types: RLAction['type'][] = ['POST', 'ENGAGE', 'WAIT', 'EVOLVE', 'ROTATE'];
    return {
      type: types[Math.floor(Math.random() * types.length)],
      parameters: { random: true },
    };
  }

  /**
   * Sélectionne l'action la plus probable
   */
  private getActionFromProbabilities(probabilities: number[]): RLAction {
    const types: RLAction['type'][] = ['POST', 'ENGAGE', 'WAIT', 'EVOLVE', 'ROTATE'];
    const maxIndex = probabilities.indexOf(Math.max(...probabilities));
    return {
      type: types[maxIndex],
      parameters: { confidence: probabilities[maxIndex] },
    };
  }

  /**
   * Calcule la log-probabilité d'une action
   */
  private getLogProbability(state: RLState, action: RLAction): number {
    const probs = this.forwardPass(state, this.policyNetwork);
    const types: RLAction['type'][] = ['POST', 'ENGAGE', 'WAIT', 'EVOLVE', 'ROTATE'];
    const index = types.indexOf(action.type);
    return Math.log(Math.max(probs[index], 1e-10));
  }

  /**
   * Met à jour les poids du réseau
   */
  private updateWeights(gradient: number): void {
    for (let i = 0; i < this.policyNetwork.weights.length; i++) {
      this.policyNetwork.weights[i] -= gradient * (Math.random() - 0.5);
    }
    this.policyNetwork.version++;
  }

  /**
   * Exporte le modèle entraîné
   */
  exportModel(): { policy: PolicyNetwork; value: PolicyNetwork; steps: number } {
    return {
      policy: { ...this.policyNetwork },
      value: { ...this.valueNetwork },
      steps: this.trainingSteps,
    };
  }

  /**
   * Importe un modèle pré-entraîné
   */
  importModel(modelData: { policy: PolicyNetwork; value: PolicyNetwork }): void {
    this.policyNetwork = { ...modelData.policy };
    this.valueNetwork = { ...modelData.value };
    console.log('[RLTrainer] Modèle importé avec succès');
  }
}

export default RLTrainer;
