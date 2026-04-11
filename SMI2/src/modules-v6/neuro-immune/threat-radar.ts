/**
 * Threat Radar - Radar de menaces pour l'immunité neuronale
 * Détecte et classe les menaces potentielles en temps réel
 */

interface Threat {
  id: string;
  type: ThreatType;
  severity: ThreatSeverity;
  source: string;
  description: string;
  detectedAt: number;
  status: ThreatStatus;
  confidence: number;
  indicators: string[];
  mitigation?: string;
}

type ThreatType = 
  | 'SECURITY_BREACH'
  | 'DATA_LEAK'
  | 'ACCOUNT_COMPROMISE'
  | 'MALICIOUS_BOT'
  | 'PHISHING'
  | 'DDOS'
  | 'REPUTATION_ATTACK'
  | 'CONTENT_MANIPULATION'
  | 'PRIVACY_VIOLATION';

type ThreatSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

type ThreatStatus = 'DETECTED' | 'ANALYZING' | 'MITIGATING' | 'RESOLVED' | 'FALSE_POSITIVE';

export class ThreatRadar {
  private threats: Map<string, Threat>;
  private threatPatterns: Map<string, RegExp>;
  private detectionThreshold: number;
  private alertCallbacks: ((threat: Threat) => void)[];

  constructor() {
    this.threats = new Map();
    this.detectionThreshold = 0.6;
    this.alertCallbacks = [];
    this.initializePatterns();
  }

  /**
   * Initialise les patterns de détection
   */
  private initializePatterns(): void {
    this.threatPatterns = new Map([
      ['PHISHING', /(?:login|verify|urgent|account|suspended|click here)/i],
      ['DATA_LEAK', /(?:password|credential|personal data|ssn|credit card)/i],
      ['MALICIOUS_BOT', /(?:automated|bot|script|scrape|crawl)/i],
      ['DDOS', /(?:flood|overload|traffic spike|request surge)/i],
      ['REPUTATION_ATTACK', /(?:fake news|scam|fraud|boycott)/i],
    ]);
  }

  /**
   * Scanne une activité pour détecter des menaces
   */
  scan(activity: {
    type: string;
    source: string;
    content?: string;
    metadata?: Record<string, any>;
  }): Threat[] {
    const detectedThreats: Threat[] = [];

    // Analyse du contenu
    if (activity.content) {
      for (const [type, pattern] of this.threatPatterns.entries()) {
        if (pattern.test(activity.content)) {
          const threat = this.createThreat(
            type as ThreatType,
            activity.source,
            activity.content,
            pattern
          );
          
          if (threat.confidence >= this.detectionThreshold) {
            detectedThreats.push(threat);
            this.registerThreat(threat);
          }
        }
      }
    }

    // Analyse des métadonnées
    if (activity.metadata) {
      const anomalyScore = this.detectAnomalies(activity.metadata);
      
      if (anomalyScore > this.detectionThreshold) {
        const threat = this.createThreat(
          'SECURITY_BREACH',
          activity.source,
          `Anomalie détectée: score ${anomalyScore.toFixed(2)}`,
          /anomaly/
        );
        threat.confidence = anomalyScore;
        detectedThreats.push(threat);
        this.registerThreat(threat);
      }
    }

    return detectedThreats;
  }

  /**
   * Crée une menace détectée
   */
  private createThreat(
    type: ThreatType,
    source: string,
    content: string,
    pattern: RegExp
  ): Threat {
    const severity = this.assessSeverity(type, content);
    
    return {
      id: `threat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      severity,
      source,
      description: this.generateDescription(type, content),
      detectedAt: Date.now(),
      status: 'DETECTED',
      confidence: this.calculateConfidence(content, pattern),
      indicators: this.extractIndicators(content, pattern),
      mitigation: this.suggestMitigation(type),
    };
  }

  /**
   * Évalue la sévérité
   */
  private assessSeverity(type: ThreatType, content: string): ThreatSeverity {
    const criticalTypes: ThreatType[] = ['SECURITY_BREACH', 'DATA_LEAK', 'DDOS'];
    const highTypes: ThreatType[] = ['ACCOUNT_COMPROMISE', 'PHISHING'];
    
    if (criticalTypes.includes(type)) return 'CRITICAL';
    if (highTypes.includes(type)) return 'HIGH';
    
    // Analyse du contenu pour ajuster
    const urgencyWords = (content.match(/(?:urgent|immediate|asap|critical)/gi) || []).length;
    if (urgencyWords >= 2) return 'HIGH';
    if (urgencyWords === 1) return 'MEDIUM';
    
    return 'MEDIUM';
  }

  /**
   * Calcule la confiance de détection
   */
  private calculateConfidence(content: string, pattern: RegExp): number {
    const matches = content.match(pattern);
    if (!matches) return 0;

    const baseConfidence = Math.min(matches.length * 0.3, 0.9);
    const lengthBonus = Math.min(content.length / 500, 0.1);
    
    return Math.min(baseConfidence + lengthBonus, 1.0);
  }

  /**
   * Extrait les indicateurs de menace
   */
  private extractIndicators(content: string, pattern: RegExp): string[] {
    const matches = content.match(pattern);
    if (!matches) return [];

    return matches.slice(0, 5).map(m => m.trim());
  }

  /**
   * Génère une description
   */
  private generateDescription(type: ThreatType, content: string): string {
    const descriptions: Record<ThreatType, string> = {
      SECURITY_BREACH: 'Tentative de violation de sécurité détectée',
      DATA_LEAK: 'Risque de fuite de données identifié',
      ACCOUNT_COMPROMISE: 'Compromission de compte suspectée',
      MALICIOUS_BOT: 'Activité de bot malveillant détectée',
      PHISHING: 'Tentative de hameçonnage identifiée',
      DDOS: 'Attaque par déni de service détectée',
      REPUTATION_ATTACK: 'Attaque contre la réputation en cours',
      CONTENT_MANIPULATION: 'Manipulation de contenu suspectée',
      PRIVACY_VIOLATION: 'Violation de vie privée détectée',
    };

    return descriptions[type] || 'Menace non spécifiée détectée';
  }

  /**
   * Suggère une mitigation
   */
  private suggestMitigation(type: ThreatType): string {
    const mitigations: Record<ThreatType, string> = {
      SECURITY_BREACH: 'Isoler le système et auditer les accès',
      DATA_LEAK: 'Révoquer les accès compromis et chiffrer les données',
      ACCOUNT_COMPROMISE: 'Réinitialiser les mots de passe et activer 2FA',
      MALICIOUS_BOT: 'Bloquer les IPs suspectes et implémenter CAPTCHA',
      PHISHING: 'Bloquer le domaine et alerter les utilisateurs',
      DDOS: 'Activer la protection DDoS et limiter le trafic',
      REPUTATION_ATTACK: 'Préparer une communication de crise',
      CONTENT_MANIPULATION: 'Vérifier l\'authenticité et corriger si nécessaire',
      PRIVACY_VIOLATION: 'Supprimer les données exposées et notifier',
    };

    return mitigations[type] || 'Analyser et répondre appropriatement';
  }

  /**
   * Détecte des anomalies dans les métadonnées
   */
  private detectAnomalies(metadata: Record<string, any>): number {
    let anomalyScore = 0;

    // Vérification des volumes anormaux
    if (metadata.requestCount && metadata.requestCount > 1000) {
      anomalyScore += 0.3;
    }

    // Vérification des horaires inhabituels
    if (metadata.timestamp) {
      const hour = new Date(metadata.timestamp).getHours();
      if (hour >= 2 && hour <= 5) {
        anomalyScore += 0.2;
      }
    }

    // Vérification des localisations suspectes
    if (metadata.location && typeof metadata.location === 'string') {
      const suspiciousLocations = ['unknown', 'proxy', 'vpn', 'tor'];
      if (suspiciousLocations.some(loc => metadata.location.toLowerCase().includes(loc))) {
        anomalyScore += 0.3;
      }
    }

    return Math.min(anomalyScore, 1.0);
  }

  /**
   * Enregistre une menace
   */
  private registerThreat(threat: Threat): void {
    this.threats.set(threat.id, threat);
    
    // Notification aux callbacks
    for (const callback of this.alertCallbacks) {
      try {
        callback(threat);
      } catch (e) {
        console.error('Erreur callback alerte:', e);
      }
    }
  }

  /**
   * Met à jour le statut d'une menace
   */
  updateThreatStatus(threatId: string, status: ThreatStatus): void {
    const threat = this.threats.get(threatId);
    if (threat) {
      threat.status = status;
    }
  }

  /**
   * Obtient les menaces actives
   */
  getActiveThreats(severity?: ThreatSeverity): Threat[] {
    const activeStatuses: ThreatStatus[] = ['DETECTED', 'ANALYZING', 'MITIGATING'];
    
    let threats = Array.from(this.threats.values())
      .filter(t => activeStatuses.includes(t.status));

    if (severity) {
      threats = threats.filter(t => t.severity === severity);
    }

    return threats.sort((a, b) => {
      const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, INFO: 4 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }

  /**
   * Souscrit aux alertes
   */
  subscribeAlerts(callback: (threat: Threat) => void): () => void {
    this.alertCallbacks.push(callback);
    
    return () => {
      const index = this.alertCallbacks.indexOf(callback);
      if (index > -1) {
        this.alertCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Statistiques des menaces
   */
  getStats(): {
    total: number;
    bySeverity: Record<ThreatSeverity, number>;
    byType: Record<ThreatType, number>;
    resolvedToday: number;
  } {
    const threats = Array.from(this.threats.values());
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const bySeverity: Record<ThreatSeverity, number> = {
      CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0,
    };

    const byType: Record<ThreatType, number> = {
      SECURITY_BREACH: 0, DATA_LEAK: 0, ACCOUNT_COMPROMISE: 0,
      MALICIOUS_BOT: 0, PHISHING: 0, DDOS: 0, REPUTATION_ATTACK: 0,
      CONTENT_MANIPULATION: 0, PRIVACY_VIOLATION: 0,
    };

    let resolvedToday = 0;

    for (const threat of threats) {
      bySeverity[threat.severity]++;
      byType[threat.type]++;
      
      if (threat.status === 'RESOLVED' && now - threat.detectedAt < dayMs) {
        resolvedToday++;
      }
    }

    return {
      total: threats.length,
      bySeverity,
      byType,
      resolvedToday,
    };
  }
}
