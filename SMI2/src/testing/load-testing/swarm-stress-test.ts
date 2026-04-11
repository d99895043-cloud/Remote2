/**
 * AETHOS SOCIAL CLOUD v6.0 - Swarm Stress Test
 * Test de charge pour la flotte Ghost Swarm
 */

interface LoadTestConfig {
  concurrentAgents: number;
  requestsPerSecond: number;
  duration: number;
  targetEndpoint: string;
}

interface LoadTestResult {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatency: number;
  p95Latency: number;
  p99Latency: number;
  errorsPerSecond: number;
}

class SwarmStressTester {
  private config: LoadTestConfig;
  private results: number[] = [];
  private errors: Error[] = [];

  constructor(config: LoadTestConfig) {
    this.config = config;
  }

  async run(): Promise<LoadTestResult> {
    console.log(`[LOAD TEST] Starting stress test with ${this.config.concurrentAgents} concurrent agents`);
    
    const startTime = Date.now();
    const promises: Promise<void>[] = [];

    for (let i = 0; i < this.config.concurrentAgents; i++) {
      promises.push(this.simulateAgent(i));
    }

    await Promise.all(promises);

    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;

    return this.calculateResults(duration);
  }

  private async simulateAgent(agentId: number): Promise<void> {
    const interval = 1000 / (this.config.requestsPerSecond / this.config.concurrentAgents);
    
    while (true) {
      const start = Date.now();
      
      try {
        // Simulation d'une requête API
        await this.simulateRequest();
        const latency = Date.now() - start;
        this.results.push(latency);
      } catch (error) {
        this.errors.push(error as Error);
      }

      await this.sleep(interval);
      
      if (Date.now() - start > this.config.duration * 1000) {
        break;
      }
    }
  }

  private async simulateRequest(): Promise<void> {
    // Simulation de latence réseau (10-100ms)
    const latency = Math.random() * 90 + 10;
    await this.sleep(latency);
    
    // Simulation d'échecs aléatoires (1%)
    if (Math.random() < 0.01) {
      throw new Error('Simulated network error');
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private calculateResults(duration: number): LoadTestResult {
    const sorted = this.results.sort((a, b) => a - b);
    const total = sorted.length;
    
    return {
      totalRequests: total,
      successfulRequests: total - this.errors.length,
      failedRequests: this.errors.length,
      averageLatency: sorted.reduce((a, b) => a + b, 0) / total,
      p95Latency: sorted[Math.floor(total * 0.95)],
      p99Latency: sorted[Math.floor(total * 0.99)],
      errorsPerSecond: this.errors.length / duration
    };
  }
}

// Exécution du test
const stressTest = new SwarmStressTester({
  concurrentAgents: 100,
  requestsPerSecond: 1000,
  duration: 60,
  targetEndpoint: '/api/v1/swarm/execute'
});

stressTest.run().then(results => {
  console.log('[LOAD TEST] Results:', JSON.stringify(results, null, 2));
});

export default SwarmStressTester;
