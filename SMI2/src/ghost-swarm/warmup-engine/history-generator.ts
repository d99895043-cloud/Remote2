/**
 * Warmup Engine - History Generator
 * Génère un historique de navigation réaliste pour le warmup des comptes
 */

import { SwarmNode } from '../swarm-controller';

export interface BrowserHistory {
  url: string;
  timestamp: number;
  duration: number;
  interactions: string[];
}

export class HistoryGenerator {
  private readonly sampleUrls = [
    'https://www.google.com/search?q=trending+topics',
    'https://www.youtube.com/watch?v=popular',
    'https://www.reddit.com/r/trending',
    'https://twitter.com/explore',
    'https://www.instagram.com/explore',
    'https://www.tiktok.com/discover',
    'https://news.ycombinator.com',
    'https://www.bbc.com/news'
  ];

  async generateHistory(node: SwarmNode): Promise<BrowserHistory[]> {
    const history: BrowserHistory[] = [];
    const numEntries = Math.floor(Math.random() * 20) + 10;

    for (let i = 0; i < numEntries; i++) {
      const url = this.sampleUrls[Math.floor(Math.random() * this.sampleUrls.length)];
      const entry: BrowserHistory = {
        url,
        timestamp: Date.now() - Math.floor(Math.random() * 86400000 * 7), // 7 derniers jours
        duration: Math.floor(Math.random() * 300000) + 5000, // 5s à 5min
        interactions: this.generateInteractions()
      };
      history.push(entry);
    }

    // Trier par timestamp
    history.sort((a, b) => a.timestamp - b.timestamp);
    return history;
  }

  async regenerateHistory(node: SwarmNode): Promise<void> {
    await this.generateHistory(node);
  }

  private generateInteractions(): string[] {
    const possibleInteractions = ['scroll', 'click', 'hover', 'type', 'pause'];
    const count = Math.floor(Math.random() * 5) + 1;
    const interactions: string[] = [];

    for (let i = 0; i < count; i++) {
      interactions.push(possibleInteractions[Math.floor(Math.random() * possibleInteractions.length)]);
    }

    return interactions;
  }
}
