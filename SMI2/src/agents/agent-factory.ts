/**
 * AETHOS SOCIAL CLOUD v6.0 - Agent Factory
 * Usine de création et de gestion des agents intelligents
 */

import { v4 as uuidv4 } from 'uuid';

export enum AgentType {
  CONTENT_CREATOR = 'content_creator',
  ENGAGEMENT_MANAGER = 'engagement_manager',
  ANALYTICS_SPECIALIST = 'analytics_specialist',
  COMMUNITY_MODERATOR = 'community_moderator',
  TREND_HUNTER = 'trend_hunter'
}

export enum AgentStatus {
  IDLE = 'idle',
  ACTIVE = 'active',
  PAUSED = 'paused',
  ERROR = 'error'
}

interface AgentConfig {
  type: AgentType;
  platform: string;
  capabilities: string[];
  maxConcurrentTasks: number;
  personality?: Record<string, any>;
}

interface AgentState {
  id: string;
  config: AgentConfig;
  status: AgentStatus;
  createdAt: Date;
  lastActiveAt?: Date;
  tasksCompleted: number;
  currentTask?: string;
}

class AgentFactory {
  private agents: Map<string, AgentState> = new Map();
  private agentPool: Map<AgentType, AgentState[]> = new Map();

  createAgent(config: AgentConfig): AgentState {
    const id = uuidv4();
    const agent: AgentState = {
      id,
      config,
      status: AgentStatus.IDLE,
      createdAt: new Date(),
      tasksCompleted: 0
    };

    this.agents.set(id, agent);
    
    // Ajouter au pool par type
    const pool = this.agentPool.get(config.type) || [];
    pool.push(agent);
    this.agentPool.set(config.type, pool);

    console.log(`[AGENT FACTORY] Created agent ${id} of type ${config.type}`);
    return agent;
  }

  getAgent(agentId: string): AgentState | undefined {
    return this.agents.get(agentId);
  }

  getAvailableAgent(type: AgentType): AgentState | undefined {
    const pool = this.agentPool.get(type) || [];
    return pool.find(agent => agent.status === AgentStatus.IDLE);
  }

  async assignTask(agentId: string, taskId: string): Promise<boolean> {
    const agent = this.agents.get(agentId);
    if (!agent || agent.status !== AgentStatus.IDLE) {
      return false;
    }

    agent.status = AgentStatus.ACTIVE;
    agent.currentTask = taskId;
    agent.lastActiveAt = new Date();

    console.log(`[AGENT FACTORY] Assigned task ${taskId} to agent ${agentId}`);
    return true;
  }

  completeTask(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (!agent) return;

    agent.tasksCompleted++;
    agent.currentTask = undefined;
    agent.status = AgentStatus.IDLE;
    agent.lastActiveAt = new Date();

    console.log(`[AGENT FACTORY] Agent ${agentId} completed task #${agent.tasksCompleted}`);
  }

  pauseAgent(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (!agent) return;

    agent.status = AgentStatus.PAUSED;
    console.log(`[AGENT FACTORY] Agent ${agentId} paused`);
  }

  resumeAgent(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (!agent || agent.status !== AgentStatus.PAUSED) return;

    agent.status = AgentStatus.IDLE;
    console.log(`[AGENT FACTORY] Agent ${agentId} resumed`);
  }

  terminateAgent(agentId: string): boolean {
    const agent = this.agents.get(agentId);
    if (!agent) return false;

    // Retirer du pool
    const pool = this.agentPool.get(agent.config.type) || [];
    const index = pool.findIndex(a => a.id === agentId);
    if (index !== -1) {
      pool.splice(index, 1);
      this.agentPool.set(agent.config.type, pool);
    }

    this.agents.delete(agentId);
    console.log(`[AGENT FACTORY] Agent ${agentId} terminated`);
    return true;
  }

  getStats(): { total: number; byStatus: Record<AgentStatus, number>; byType: Record<AgentType, number> } {
    const stats = {
      total: this.agents.size,
      byStatus: {} as Record<AgentStatus, number>,
      byType: {} as Record<AgentType, number>
    };

    Object.values(AgentStatus).forEach(status => {
      stats.byStatus[status] = 0;
    });

    Object.values(AgentType).forEach(type => {
      stats.byType[type] = 0;
    });

    this.agents.forEach(agent => {
      stats.byStatus[agent.status]++;
      stats.byType[agent.config.type]++;
    });

    return stats;
  }
}

export default AgentFactory;
