/**
 * Governance - Compliance Engine
 * Moteur de conformité RGPD et réglementations
 */

export interface ComplianceRule {
  id: string;
  name: string;
  category: 'RGPD' | 'CCPA' | 'ETHICS' | 'PLATFORM';
  enabled: boolean;
  validator: (data: any) => boolean;
}

export interface AuditLog {
  timestamp: number;
  action: string;
  userId?: string;
  compliance: boolean;
  details: any;
}

export class ComplianceEngine {
  private rules: Map<string, ComplianceRule>;
  private auditLogs: AuditLog[];

  constructor() {
    this.rules = new Map();
    this.auditLogs = [];
    this.initializeRules();
  }

  private initializeRules(): void {
    // Règle RGPD: Consentement requis
    this.rules.set('rgpd_consent', {
      id: 'rgpd_consent',
      name: 'Consentement Utilisateur',
      category: 'RGPD',
      enabled: true,
      validator: (data) => data.consent === true
    });

    // Règle RGPD: Droit à l'oubli
    this.rules.set('rgpd_erasure', {
      id: 'rgpd_erasure',
      name: 'Droit à l\'effacement',
      category: 'RGPD',
      enabled: true,
      validator: (data) => data.erasureRequest === undefined || data.erasureRequest === false
    });

    // Règle Éthique: Pas de manipulation mineurs
    this.rules.set('ethics_minors', {
      id: 'ethics_minors',
      name: 'Protection des Mineurs',
      category: 'ETHICS',
      enabled: true,
      validator: (data) => data.targetAge === undefined || data.targetAge >= 18
    });
  }

  validate(action: string, data: any): { compliant: boolean; violations: string[] } {
    const violations: string[] = [];

    for (const [id, rule] of this.rules.entries()) {
      if (rule.enabled && !rule.validator(data)) {
        violations.push(`${rule.name} (${rule.category})`);
      }
    }

    this.log(action, data, violations.length === 0);

    return {
      compliant: violations.length === 0,
      violations
    };
  }

  private log(action: string, data: any, compliance: boolean): void {
    this.auditLogs.push({
      timestamp: Date.now(),
      action,
      compliance,
      details: data
    });

    // Garder seulement les 1000 derniers logs
    if (this.auditLogs.length > 1000) {
      this.auditLogs.shift();
    }
  }

  getAuditLogs(filter?: { compliant?: boolean }): AuditLog[] {
    if (!filter) return [...this.auditLogs];
    return this.auditLogs.filter(log => 
      filter.compliant === undefined || log.compliance === filter.compliant
    );
  }

  exportAuditReport(): string {
    const report = {
      generatedAt: new Date().toISOString(),
      totalActions: this.auditLogs.length,
      compliantActions: this.auditLogs.filter(l => l.compliance).length,
      violations: this.auditLogs.filter(l => !l.compliance).length
    };
    return JSON.stringify(report, null, 2);
  }
}
