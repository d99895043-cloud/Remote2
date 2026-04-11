// ==============================================================================
// ORCHESTRATOR - Chef d'orchestre principal du système cognitif
// Coordonne tous les modules de la triade cognitive
// ==============================================================================

import CoreStrategist from './omni-mind/core-strategist';
import { AgentProfile, CognitiveDecision } from '../types/global';

export class Orchestrator {
  private strategist: CoreStrategist;
  private agents: Map<string, AgentProfile>;
  private isRunning: boolean;

  constructor() {
    this.strategist = new CoreStrategist();
    this.agents = new Map();
    this.isRunning = false;
  }

  async initialize(): Promise<void> {
    console.log('🎻 Initialisation de l\'Orchestrator Aethos v6.0...');
    this.isRunning = true;
    console.log('✅ Orchestrator prêt');
  }

  async deployAgent(agentConfig: Partial<AgentProfile>): Promise<AgentProfile> {
    const agent: AgentProfile = {
      id: `agent_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      persona: {
        name: agentConfig.persona?.name || 'Default',
        tone: agentConfig.persona?.tone || 'professional',
        expertise: agentConfig.persona?.expertise || [],
        language: agentConfig.persona?.language || 'en',
        bio: agentConfig.persona?.bio || ''
      },
      reputation: 50,
      capabilities: agentConfig.capabilities || ['engagement'],
      status: 'idle',
      ...agentConfig
    };

    this.agents.set(agent.id, agent);
    this.strategist.registerAgent(agent);
    console.log(`🤖 Agent déployé: ${agent.persona.name} (${agent.id})`);

    return agent;
  }

  async executeMission(agentId: string, objective: string, context: any): Promise<CognitiveDecision> {
    const agent = this.agents.get(agentId);
    if (!agent) throw new Error(`Agent ${agentId} non trouvé`);

    console.log(`🎯 Mission: ${objective} pour ${agent.persona.name}`);
    const decision = await this.strategist.formulateStrategy(objective, context);
    console.log(`✅ Mission exécutée avec confiance: ${(decision.confidence * 100).toFixed(1)}%`);

    return decision;
  }

  getStatus(): { totalAgents: number; running: boolean } {
    return {
      totalAgents: this.agents.size,
      running: this.isRunning
    };
  }

  shutdown(): void {
    this.isRunning = false;
    console.log('🛑 Orchestrator arrêté');
  }
}

export default Orchestrator;
