/**
 * Decision Router - Routeur de décisions cognitives
 * Aiguille les décisions vers les modules appropriés
 */

import { DecisionRoute, CognitiveState, Result, Success, Failure } from '../../types/global'; import { success, failure } from '../../types/global';

interface RoutingRule {
  id: string;
  condition: (route: DecisionRoute) => boolean;
  targetModules: string[];
  priority: number;
}

interface RoutingMetrics {
  totalRouted: number;
  avgLatency: number;
  errorRate: number;
  moduleDistribution: Record<string, number>;
}

export class DecisionRouter {
  private rules: RoutingRule[] = [];
  private metrics: RoutingMetrics;
  private routeHistory: DecisionRoute[] = [];
  private maxHistorySize = 500;

  constructor() {
    this.metrics = {
      totalRouted: 0,
      avgLatency: 0,
      errorRate: 0,
      moduleDistribution: {}
    };

    this.initializeDefaultRules();
  }

  /**
   * Initialise les règles de routage par défaut
   */
  private initializeDefaultRules(): void {
    // Règles pour la triade cognitive
    this.addRule({
      id: 'strategy_route',
      condition: (route) => route.action?.startsWith('STRATEGY_') ?? false,
      targetModules: ['omni-mind', 'nexus-hive'],
      priority: 10
    });

    this.addRule({
      id: 'growth_route',
      condition: (route) => (route.action?.startsWith('GROWTH_') ?? false) || (route.action?.startsWith('VIRAL_') ?? false),
      targetModules: ['turbo-growth', 'quantum-sync'],
      priority: 10
    });

    this.addRule({
      id: 'security_route',
      condition: (route) => (route.action?.startsWith('SECURITY_') ?? false) || (route.action?.startsWith('THREAT_') ?? false),
      targetModules: ['guardian', 'neuro-immune'],
      priority: 15 // Priorité plus haute pour la sécurité
    });

    this.addRule({
      id: 'content_route',
      condition: (route) => (route.action?.startsWith('CONTENT_') ?? false) || (route.action?.startsWith('CREATE_') ?? false),
      targetModules: ['nova-genesis', 'synthetic-reality'],
      priority: 8
    });

    this.addRule({
      id: 'social_route',
      condition: (route) => (route.action?.startsWith('SOCIAL_') ?? false) || (route.action?.startsWith('POST_') ?? false),
      targetModules: ['ghost-swarm', 'platform-adapters'],
      priority: 9
    });

    this.addRule({
      id: 'market_route',
      condition: (route) => (route.action?.startsWith('MARKET_') ?? false) || (route.action?.startsWith('TRADE_') ?? false),
      targetModules: ['consciousness-market'],
      priority: 10
    });

    this.addRule({
      id: 'temporal_route',
      condition: (route) => (route.action?.startsWith('TEMPORAL_') ?? false) || (route.action?.startsWith('SIMULATE_') ?? false),
      targetModules: ['temporal-destiny'],
      priority: 10
    });
  }

  /**
   * Ajoute une règle de routage personnalisée
   */
  addRule(rule: RoutingRule): void {
    this.rules.push(rule);
    this.rules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Retire une règle de routage
   */
  removeRule(ruleId: string): Result<void> {
    const initialLength = this.rules.length;
    this.rules = this.rules.filter(r => r.id !== ruleId);
    
    if (this.rules.length === initialLength) {
      return failure(new Error(`Règle ${ruleId} non trouvée`));
    }
    
    return success(undefined);
  }

  /**
   * Route une décision vers les modules appropriés
   */
  route(route: DecisionRoute): Result<string[]> {
    const startTime = Date.now();
    
    // Trouver les règles correspondantes
    const matchingRules = this.rules.filter(rule => rule.condition(route));
    
    if (matchingRules.length === 0) {
      return failure(new Error(`Aucune règle de routage ne correspond à l'action: ${route.action}`));
    }

    // Extraire les modules cibles (priorité aux règles de plus haute priorité)
    const targetModules = new Set<string>();
    for (const rule of matchingRules) {
      rule.targetModules.forEach(mod => targetModules.add(mod));
    }

    // Mettre à jour les métriques
    this.updateMetrics(Array.from(targetModules), Date.now() - startTime, false);

    // Historique
    this.routeHistory.push(route);
    if (this.routeHistory.length > this.maxHistorySize) {
      this.routeHistory.shift();
    }

    return success(Array.from(targetModules));
  }

  /**
   * Met à jour les métriques de routage
   */
  private updateMetrics(targetModules: string[], latency: number, isError: boolean): void {
    this.metrics.totalRouted++;
    
    // Moyenne mobile pour la latence
    this.metrics.avgLatency = 
      (this.metrics.avgLatency * (this.metrics.totalRouted - 1) + latency) / 
      this.metrics.totalRouted;

    // Taux d'erreur
    const totalErrors = this.metrics.errorRate * (this.metrics.totalRouted - 1);
    this.metrics.errorRate = (totalErrors + (isError ? 1 : 0)) / this.metrics.totalRouted;

    // Distribution par module
    targetModules.forEach(mod => {
      this.metrics.moduleDistribution[mod] = (this.metrics.moduleDistribution[mod] || 0) + 1;
    });
  }

  /**
   * Valide si une route est bien formée
   */
  validateRoute(route: DecisionRoute): Result<void> {
    if (!route.targetModule || route.targetModule.trim() === '') {
      return failure(new Error('targetModule est requis'));
    }

    if (!route.action || route.action.trim() === '') {
      return failure(new Error('action est requis'));
    }

    if (!route.parameters || typeof route.parameters !== 'object') {
      return failure(new Error('parameters doit être un objet'));
    }

    if (!route.timestamp || route.timestamp <= 0) {
      return failure(new Error('timestamp invalide'));
    }

    return success(undefined);
  }

  /**
   * Optimise automatiquement les règles basées sur l'historique
   */
  optimizeRules(): Result<void> {
    if (this.routeHistory.length < 100) {
      return failure(new Error('Historique insuffisant pour l\'optimisation'));
    }

    // Analyser les patterns de routage
    const actionPatterns: Record<string, Set<string>> = {};
    
    this.routeHistory.forEach(route => {
      if (!route.action) return;
      const actionPrefix = route.action.split('_')[0] || 'unknown';
      if (!actionPatterns[actionPrefix]) {
        actionPatterns[actionPrefix] = new Set();
      }
      actionPatterns[actionPrefix].add(route.targetModule);
    });

    // Créer des règles optimisées pour les patterns fréquents
    Object.entries(actionPatterns).forEach(([prefix, modules]) => {
      const existingRule = this.rules.find(r => 
        r.condition({ id: '', source: '', destination: '', action: `${prefix}_TEST`, targetModule: '', parameters: {}, timestamp: 0, priority: 1, cognitiveLoad: 'low' })
      );

      if (!existingRule && modules.size > 0) {
        this.addRule({
          id: `auto_${prefix.toLowerCase()}`,
          condition: (route) => route.action?.startsWith(`${prefix}_`) ?? false,
          targetModules: Array.from(modules),
          priority: 5
        });
      }
    });

    return success(undefined);
  }

  /**
   * Récupère les métriques actuelles
   */
  getMetrics(): RoutingMetrics {
    return { ...this.metrics };
  }

  /**
   * Récupère l'historique des routes
   */
  getRouteHistory(limit: number = 50): DecisionRoute[] {
    return this.routeHistory.slice(-limit);
  }

  /**
   * Réinitialise les métriques
   */
  resetMetrics(): void {
    this.metrics = {
      totalRouted: 0,
      avgLatency: 0,
      errorRate: 0,
      moduleDistribution: {}
    };
  }

  /**
   * Génère un rapport de performance du routeur
   */
  generateReport(): {
    efficiency: number;
    mostUsedModules: Array<{ module: string; count: number }>;
    recommendations: string[];
  } {
    const efficiency = 1 - this.metrics.errorRate;
    
    const sortedModules = Object.entries(this.metrics.moduleDistribution)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([module, count]) => ({ module, count }));

    const recommendations: string[] = [];

    if (this.metrics.avgLatency > 100) {
      recommendations.push('La latence moyenne est élevée. Envisagez d\'optimiser les règles de routage.');
    }

    if (this.metrics.errorRate > 0.1) {
      recommendations.push('Taux d\'erreur élevé. Vérifiez les règles de routage et les modules cibles.');
    }

    if (Object.keys(this.metrics.moduleDistribution).length < 3) {
      recommendations.push('Peu de modules utilisés. Envisagez d\'élargir la distribution.');
    }

    return {
      efficiency,
      mostUsedModules: sortedModules,
      recommendations
    };
  }
}

export default DecisionRouter;
