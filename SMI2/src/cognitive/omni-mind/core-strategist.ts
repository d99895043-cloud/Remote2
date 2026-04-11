// ==============================================================================
// CORE STRATEGIST - Chef d'orchestre de la Triade Cognitive
// Prend les décisions stratégiques via simulations Monte Carlo
// ==============================================================================

import { AgentProfile, CognitiveDecision, ActionPlan, AgentStatus } from '../../types/global';

interface SimulationResult {
  successProbability: number;
  expectedReach: number;
  riskScore: number;
  recommendedActions: ActionPlan[];
  type: string;
  category?: string;
}

export class CoreStrategist {
  private agents: Map<string, AgentProfile>;
  private simulationCount: number;

  constructor() {
    this.agents = new Map();
    this.simulationCount = 0;
  }

  registerAgent(agent: AgentProfile): void {
    this.agents.set(agent.id, agent);
    console.log(`[Strategist] Agent ${agent.persona.name} enregistré`);
  }

  async formulateStrategy(objective: string, context: any): Promise<CognitiveDecision> {
    console.log(`[Strategist] Formulation de stratégie pour: ${objective}`);
    
    const simulations = await this.runMonteCarloSimulations(objective, context, 1000);
    const bestStrategy = this.selectOptimalStrategy(simulations);

    return {
      strategy: bestStrategy.type,
      confidence: bestStrategy.successProbability,
      riskLevel: this.assessRisk(bestStrategy.riskScore),
      actions: bestStrategy.recommendedActions,
      timestamp: Date.now()
    };
  }

  private async runMonteCarloSimulations(
    objective: string, 
    context: any, 
    iterations: number
  ): Promise<SimulationResult[]> {
    const results: SimulationResult[] = [];
    
    for (let i = 0; i < iterations; i++) {
      const result = await this.simulateScenario(objective, context);
      results.push(result);
    }
    
    this.simulationCount += iterations;
    return results;
  }

  private async simulateScenario(objective: string, context: any): Promise<SimulationResult> {
    const baseProbability = 0.6 + Math.random() * 0.35;
    const reach = Math.floor(Math.random() * 100000);
    const risk = Math.random();
    
    return {
      type: 'strategy',
      category: 'cognitive',
      successProbability: baseProbability,
      expectedReach: reach,
      riskScore: risk,
      recommendedActions: this.generateActionPlan(objective, baseProbability)
    };
  }

  private generateActionPlan(objective: string, confidence: number): ActionPlan[] {
    const actions: ActionPlan[] = [];
    
    if (confidence > 0.8) {
      actions.push({
        type: 'post',
        target: 'primary_audience',
        content: `Contenu optimisé pour: ${objective}`,
        schedule: Date.now() + 3600000
      });
    }
    
    actions.push({
      type: 'analyze',
      target: 'competitor_landscape'
    });

    return actions;
  }

  private selectOptimalStrategy(simulations: SimulationResult[]): SimulationResult {
    return simulations.reduce((best, current) => 
      current.successProbability > best.successProbability ? current : best
    );
  }

  private assessRisk(riskScore: number): 'low' | 'medium' | 'high' | 'critical' {
    if (riskScore < 0.3) return 'low';
    if (riskScore < 0.6) return 'medium';
    if (riskScore < 0.85) return 'high';
    return 'critical';
  }

  getStats(): { totalAgents: number; simulationsRun: number } {
    return {
      totalAgents: this.agents.size,
      simulationsRun: this.simulationCount
    };
  }
}

export default CoreStrategist;
