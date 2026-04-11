/**
 * TimelineSimulator - Simulateur de Lignes Temporelles
 * Prédit et simule les futurs possibles
 */

import { Decision, Context } from '../../types/global';

export interface Timeline {
  id: string;
  probability: number;
  events: TimelineEvent[];
  outcome: string;
}

export interface TimelineEvent {
  timestamp: number;
  type: string;
  impact: number;
  description: string;
}

export class TimelineSimulator {
  private timelines: Timeline[] = [];
  private readonly BRANCHING_FACTOR = 3;
  private readonly MAX_DEPTH = 5;

  async simulate(currentContext: Context, decision: Decision): Promise<Timeline[]> {
    console.log('[TimelineSimulator] Démarrage simulation...');
    
    this.timelines = [];
    
    for (let i = 0; i < this.BRANCHING_FACTOR; i++) {
      const timeline: Timeline = {
        id: crypto.randomUUID(),
        probability: 1 / this.BRANCHING_FACTOR,
        events: [],
        outcome: ''
      };
      
      let context = { ...currentContext };
      
      for (let depth = 0; depth < this.MAX_DEPTH; depth++) {
        const event = await this.generateEvent(context, decision, depth);
        timeline.events.push(event);
        
        context = this.updateContext(context, event);
        timeline.probability *= event.impact;
      }
      
      timeline.outcome = this.calculateOutcome(timeline.events);
      this.timelines.push(timeline);
    }
    
    this.normalizeProbabilities();
    return this.timelines;
  }

  private async generateEvent(context: Context, decision: Decision, depth: number): Promise<TimelineEvent> {
    const eventTypes = ['social', 'economic', 'technological', 'cultural'];
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    
    return {
      timestamp: Date.now() + (depth + 1) * 86400000,
      type,
      impact: 0.7 + Math.random() * 0.3,
      description: `Événement ${type} à J+${depth + 1}`
    };
  }

  private updateContext(context: Context, event: TimelineEvent): Context {
    return {
      ...context,
      timestamp: event.timestamp
    };
  }

  private calculateOutcome(events: TimelineEvent[]): string {
    const totalImpact = events.reduce((sum, e) => sum + e.impact, 0);
    if (totalImpact > 4) return 'Transformation majeure';
    if (totalImpact > 3) return 'Évolution significative';
    if (totalImpact > 2) return 'Changement modéré';
    return 'Stabilité relative';
  }

  private normalizeProbabilities(): void {
    const total = this.timelines.reduce((sum, t) => sum + t.probability, 0);
    this.timelines.forEach(t => {
      t.probability /= total;
    });
  }

  getMostProbableTimeline(): Timeline | null {
    if (this.timelines.length === 0) return null;
    return this.timelines.reduce((max, t) => t.probability > max.probability ? t : max);
  }
}
