/**
 * Guardian Module - Système de protection et conformité
 * Surveille les menaces et assure la conformité réglementaire
 */

import { GuardianState, ThreatLevel, ComplianceStatus, AethosEvent, AethosEventType, Result, Success, Failure } from '../../types/global'; import { success, failure } from '../../types/global';

interface GuardianConfig {
  autoResponseEnabled: boolean;
  complianceMode: 'STRICT' | 'BALANCED' | 'PERMISSIVE';
  threatDetectionSensitivity: number; // 0-1
}

interface ThreatInfo {
  id: string;
  type: string;
  severity: ThreatLevel;
  source: string;
  timestamp: number;
  mitigated: boolean;
}

export class GuardianModule {
  private state: GuardianState;
  private config: GuardianConfig;
  private threatHistory: ThreatInfo[] = [];
  private auditLog: AethosEvent[] = [];

  constructor(config: Partial<GuardianConfig> = {}) {
    this.config = {
      autoResponseEnabled: config.autoResponseEnabled ?? true,
      complianceMode: config.complianceMode ?? 'BALANCED',
      threatDetectionSensitivity: config.threatDetectionSensitivity ?? 0.7
    };

    this.state = {
      threatLevel: 'none',
      complianceStatus: { rgpd: true, ccpa: true, ethical: true, issues: [], status: 'compliant' },
      activeThreats: [],
      lastAudit: Date.now(),
      activeDefenses: []
    };
  }

  /**
   * Détecte et évalue une menace potentielle
   */
  detectThreat(threatType: string, source: string, confidence: number): Result<ThreatInfo> {
    if (confidence < this.config.threatDetectionSensitivity) {
      return failure(new Error('Confidence trop faible pour déclencher une alerte'));
    }

    const severity = this.calculateSeverity(threatType, confidence);
    const threat: ThreatInfo = {
      id: `threat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: threatType,
      severity,
      source,
      timestamp: Date.now(),
      mitigated: false
    };

    this.threatHistory.push(threat);
    this.updateOverallThreatLevel();

    this.logEvent({
      id: threat.id,
      type: 'threat',
      data: threat,
      timestamp: threat.timestamp,
      agentId: 'GuardianModule'
    });

    if (this.config.autoResponseEnabled && severity !== 'low') {
      this.activateCountermeasures(threat);
    }

    return success(threat);
  }

  /**
   * Calcule la sévérité d'une menace
   */
  private calculateSeverity(threatType: string, confidence: number): ThreatLevel {
    const criticalTypes = ['DATA_BREACH', 'UNAUTHORIZED_ACCESS', 'INJECTION_ATTACK'];
    const highTypes = ['RATE_LIMIT_EXCEEDED', 'SUSPICIOUS_PATTERN', 'API_ABUSE'];
    
    if (criticalTypes.includes(threatType) && confidence > 0.9) {
      return 'critical';
    }
    
    if (criticalTypes.includes(threatType) || (highTypes.includes(threatType) && confidence > 0.8)) {
      return 'high';
    }
    
    if (highTypes.includes(threatType) || confidence > 0.6) {
      return 'medium';
    }
    
    return 'low';
  }

  /**
   * Active les contre-mesures appropriées
   */
  private activateCountermeasures(threat: ThreatInfo): void {
    const defenses: string[] = [];

    switch (threat.severity) {
      case 'critical':
        defenses.push('EMERGENCY_SHUTDOWN', 'ISOLATE_SYSTEM', 'ALERT_ADMINS');
        break;
      case 'high':
        defenses.push('RATE_LIMIT_STRICT', 'BLOCK_SOURCE', 'INCREASE_MONITORING');
        break;
      case 'medium':
        defenses.push('LOG_ENHANCED', 'TEMPORARY_RESTRICTION');
        break;
      case 'low':
        defenses.push('MONITOR_ONLY');
        break;
    }

    this.state.activeDefenses = [...new Set([...(this.state.activeDefenses || []), ...defenses])];
    
    this.logEvent({
      id: `defense_${threat.id}`,
      type: 'swarm_action',
      data: { threatId: threat.id, activatedDefenses: defenses },
      timestamp: Date.now(),
      agentId: 'GuardianModule'
    });
  }

  /**
   * Met à jour le niveau de menace global
   */
  private updateOverallThreatLevel(): void {
    const recentThreats = this.threatHistory.filter(
      t => !t.mitigated && Date.now() - t.timestamp < 3600000 // 1 heure
    );

    const hasCritical = recentThreats.some(t => t.severity === 'critical');
    const hasHigh = recentThreats.some(t => t.severity === 'high');
    const hasMedium = recentThreats.some(t => t.severity === 'medium');

    if (hasCritical) {
      this.state.threatLevel = 'critical';
    } else if (hasHigh) {
      this.state.threatLevel = 'high';
    } else if (hasMedium) {
      this.state.threatLevel = 'medium';
    } else if (recentThreats.length > 0) {
      this.state.threatLevel = 'low';
    } else {
      this.state.threatLevel = 'none';
    }
  }

  /**
   * Vérifie la conformité RGPD et autres réglementations
   */
  checkCompliance(dataProcessing: {
    hasConsent: boolean;
    dataRetention: number; // jours
    encryptionEnabled: boolean;
    anonymizationUsed: boolean;
  }): Result<ComplianceStatus> {
    let violations: string[] = [];

    if (!dataProcessing.hasConsent) {
      violations.push('CONSENT_MISSING');
    }

    if (dataProcessing.dataRetention > 365) {
      violations.push('RETENTION_EXCEEDED');
    }

    if (!dataProcessing.encryptionEnabled) {
      violations.push('ENCRYPTION_REQUIRED');
    }

    if (violations.length === 0) {
      this.state.complianceStatus = { ...this.state.complianceStatus, status: 'compliant', issues: [] };
    } else if (violations.length <= 1 && this.config.complianceMode !== 'STRICT') {
      this.state.complianceStatus = { ...this.state.complianceStatus, status: 'review', issues: violations };
    } else {
      this.state.complianceStatus = { ...this.state.complianceStatus, status: 'non-compliant', issues: violations };
    }

    this.logEvent({
      id: `compliance_${Date.now()}`,
      type: 'action',
      data: { status: this.state.complianceStatus.status, violations },
      timestamp: Date.now(),
      agentId: 'GuardianModule'
    });

    if (violations.length > 0) {
      return failure(new Error(`Violations: ${violations.join(', ')}`));
    }

    return success(this.state.complianceStatus);
  }

  /**
   * Mitigue une menace identifiée
   */
  mitigateThreat(threatId: string): Result<void> {
    const threat = this.threatHistory.find(t => t.id === threatId);
    
    if (!threat) {
      return failure(new Error('Menace non trouvée'));
    }

    threat.mitigated = true;
    this.updateOverallThreatLevel();

    // Nettoyer les défenses si toutes les menaces sont mitigées
    const activeThreats = this.threatHistory.filter(t => !t.mitigated);
    if (activeThreats.length === 0) {
      this.state.activeDefenses = [];
    }

    return success(undefined);
  }

  /**
   * Enregistre un événement dans l'audit log
   */
  private logEvent(event: AethosEvent): void {
    this.auditLog.push(event);
    // Garder seulement les 1000 derniers événements
    if (this.auditLog.length > 1000) {
      this.auditLog.shift();
    }
  }

  /**
   * Récupère l'état actuel du gardien
   */
  getState(): GuardianState {
    return { ...this.state };
  }

  /**
   * Récupère l'historique des menaces
   */
  getThreatHistory(limit: number = 100): ThreatInfo[] {
    return this.threatHistory.slice(-limit);
  }

  /**
   * Génère un rapport de sécurité
   */
  generateSecurityReport(): {
    totalThreats: number;
    activeThreats: number;
    mitigatedThreats: number;
    currentThreatLevel: ThreatLevel;
    complianceStatus: string;
    activeDefensesCount: number;
  } {
    const activeThreats = this.threatHistory.filter(t => !t.mitigated);
    
    return {
      totalThreats: this.threatHistory.length,
      activeThreats: activeThreats.length,
      mitigatedThreats: this.threatHistory.length - activeThreats.length,
      currentThreatLevel: this.state.threatLevel,
      complianceStatus: this.state.complianceStatus.status || 'pending',
      activeDefensesCount: (this.state.activeDefenses || []).length
    };
  }
}

export default GuardianModule;
