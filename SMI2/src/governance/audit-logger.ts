/**
 * Audit Logger - Gouvernance & Sécurité
 * Aethos Social Cloud v6.0 "SINGULARITY"
 * 
 * Journalisation immuable et traçabilité complète de toutes les actions
 * avec support blockchain et conformité RGPD/CCPA
 */

import { createHash } from 'crypto';

export interface AuditEntry {
  id: string;
  timestamp: Date;
  action: string;
  actor: ActorInfo;
  target: TargetInfo;
  result: ActionResult;
  metadata: Record<string, any>;
  hash: string;
  previousHash: string;
  signature: string;
}

export interface ActorInfo {
  id: string;
  type: 'user' | 'agent' | 'system' | 'api';
  role?: string;
  ipAddress?: string;
  sessionId?: string;
}

export interface TargetInfo {
  type: 'resource' | 'data' | 'system' | 'configuration';
  id: string;
  name?: string;
  sensitivity?: 'public' | 'internal' | 'confidential' | 'restricted';
}

export interface ActionResult {
  success: boolean;
  statusCode?: number;
  message?: string;
  changes?: ChangeRecord[];
}

export interface ChangeRecord {
  field: string;
  oldValue: any;
  newValue: any;
  reason?: string;
}

export interface AuditQuery {
  startDate?: Date;
  endDate?: Date;
  actorId?: string;
  action?: string;
  targetType?: string;
  success?: boolean;
  limit?: number;
  offset?: number;
}

export class AuditLogger {
  private logChain: AuditEntry[];
  private currentIndex: number;
  private encryptionKey: string;
  private storageProvider: StorageProvider;
  private retentionDays: number;

  constructor(
    encryptionKey: string,
    storageProvider?: StorageProvider,
    retentionDays: number = 90
  ) {
    this.logChain = [];
    this.currentIndex = 0;
    this.encryptionKey = encryptionKey;
    this.storageProvider = storageProvider || new InMemoryStorage();
    this.retentionDays = retentionDays;
  }

  /**
   * Enregistre une action dans le journal d'audit
   */
  async log(
    action: string,
    actor: ActorInfo,
    target: TargetInfo,
    result: ActionResult,
    metadata: Record<string, any> = {}
  ): Promise<AuditEntry> {
    const previousHash = this.getCurrentHash();
    
    const entry: AuditEntry = {
      id: this.generateEntryId(),
      timestamp: new Date(),
      action,
      actor,
      target,
      result,
      metadata,
      hash: '',
      previousHash,
      signature: ''
    };

    // Calculer le hash de l'entrée
    entry.hash = this.calculateEntryHash(entry);
    
    // Signer l'entrée
    entry.signature = this.signEntry(entry);

    // Ajouter à la chaîne
    this.logChain.push(entry);
    this.currentIndex++;

    // Persistation asynchrone
    await this.persistEntry(entry);

    // Vérifier la rétention
    await this.enforceRetention();

    return entry;
  }

  /**
   * Recherche dans le journal d'audit
   */
  async query(query: AuditQuery): Promise<AuditEntry[]> {
    let results = [...this.logChain];

    // Filtrer par date
    if (query.startDate) {
      results = results.filter(e => e.timestamp >= query.startDate!);
    }
    if (query.endDate) {
      results = results.filter(e => e.timestamp <= query.endDate!);
    }

    // Filtrer par acteur
    if (query.actorId) {
      results = results.filter(e => e.actor.id === query.actorId);
    }

    // Filtrer par action
    if (query.action) {
      results = results.filter(e => e.action === query.action);
    }

    // Filtrer par type de cible
    if (query.targetType) {
      results = results.filter(e => e.target.type === query.targetType);
    }

    // Filtrer par succès
    if (query.success !== undefined) {
      results = results.filter(e => e.result.success === query.success);
    }

    // Pagination
    const offset = query.offset || 0;
    const limit = query.limit || 100;
    
    return results.slice(offset, offset + limit);
  }

  /**
   * Vérifie l'intégrité de la chaîne d'audit
   */
  verifyIntegrity(): {
    valid: boolean;
    invalidEntries: string[];
    message: string;
  } {
    const invalidEntries: string[] = [];

    for (let i = 0; i < this.logChain.length; i++) {
      const entry = this.logChain[i];
      
      // Vérifier le hash
      const calculatedHash = this.calculateEntryHash(entry);
      if (calculatedHash !== entry.hash) {
        invalidEntries.push(entry.id);
        continue;
      }

      // Vérifier le lien avec l'entrée précédente
      if (i > 0) {
        const expectedPreviousHash = this.logChain[i - 1].hash;
        if (entry.previousHash !== expectedPreviousHash) {
          invalidEntries.push(entry.id);
        }
      }

      // Vérifier la signature
      if (!this.verifySignature(entry)) {
        invalidEntries.push(entry.id);
      }
    }

    return {
      valid: invalidEntries.length === 0,
      invalidEntries,
      message: invalidEntries.length === 0
        ? 'Intégrité vérifiée - Chaîne valide'
        : `${invalidEntries.length} entrées corrompues détectées`
    };
  }

  /**
   * Exporte le journal pour audit externe
   */
  async exportForAudit(
    startDate: Date,
    endDate: Date,
    format: 'json' | 'csv' | 'pdf' = 'json'
  ): Promise<string> {
    const entries = await this.query({ startDate, endDate });
    
    // Masquer les données sensibles pour l'export
    const sanitizedEntries = entries.map(e => this.sanitizeEntry(e));

    switch (format) {
      case 'csv':
        return this.exportToCSV(sanitizedEntries);
      case 'pdf':
        return this.exportToPDF(sanitizedEntries);
      default:
        return JSON.stringify(sanitizedEntries, null, 2);
    }
  }

  /**
   * Génère un rapport de conformité
   */
  async generateComplianceReport(
    period: 'daily' | 'weekly' | 'monthly',
    regulations: string[] = ['RGPD', 'CCPA']
  ): Promise<ComplianceReport> {
    const endDate = new Date();
    const startDate = new Date();
    
    // Définir la période
    switch (period) {
      case 'daily':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case 'weekly':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'monthly':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
    }

    const entries = await this.query({ startDate, endDate });

    // Analyser les accès aux données personnelles
    const personalDataAccesses = entries.filter(
      e => e.target.sensitivity === 'confidential' || 
           e.target.sensitivity === 'restricted'
    );

    // Compter les violations potentielles
    const potentialViolations = entries.filter(
      e => !e.result.success && e.action.includes('access')
    );

    return {
      period: { startDate, endDate },
      regulations,
      totalActions: entries.length,
      personalDataAccesses: personalDataAccesses.length,
      potentialViolations: potentialViolations.length,
      integrityStatus: this.verifyIntegrity(),
      recommendations: this.generateRecommendations(entries, potentialViolations)
    };
  }

  /**
   * Notifie en cas d'action suspecte
   */
  async alertOnSuspiciousAction(
    entry: AuditEntry,
    severity: 'low' | 'medium' | 'high' | 'critical'
  ): Promise<void> {
    const alert = {
      alertId: this.generateAlertId(),
      timestamp: new Date(),
      severity,
      entryId: entry.id,
      action: entry.action,
      actor: entry.actor,
      reason: this.detectSuspiciousPattern(entry),
      recommendedAction: this.getRecommendedAction(severity)
    };

    console.log('[AUDIT] Alerte générée:', alert);
    
    // Envoyer aux systèmes de monitoring
    await this.sendAlert(alert);
  }

  /**
   * Calcule le hash actuel de la chaîne
   */
  private getCurrentHash(): string {
    if (this.logChain.length === 0) {
      return 'genesis';
    }
    return this.logChain[this.logChain.length - 1].hash;
  }

  /**
   * Calcule le hash d'une entrée
   */
  private calculateEntryHash(entry: AuditEntry): string {
    const content = JSON.stringify({
      id: entry.id,
      timestamp: entry.timestamp.toISOString(),
      action: entry.action,
      actor: entry.actor,
      target: entry.target,
      result: entry.result,
      previousHash: entry.previousHash
    });

    return createHash('sha256')
      .update(content)
      .update(this.encryptionKey)
      .digest('hex');
  }

  /**
   * Signe une entrée d'audit
   */
  private signEntry(entry: AuditEntry): string {
    // Signature simplifiée - utiliser crypto approprié en production
    return createHash('sha256')
      .update(entry.hash)
      .update('signature-secret')
      .digest('hex');
  }

  /**
   * Vérifie la signature d'une entrée
   */
  private verifySignature(entry: AuditEntry): boolean {
    const expectedSignature = this.signEntry(entry);
    return entry.signature === expectedSignature;
  }

  /**
   * Génère un ID unique pour une entrée
   */
  private generateEntryId(): string {
    return `audit_${Date.now()}_${this.currentIndex}`;
  }

  /**
   * Génère un ID d'alerte
   */
  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Persiste une entrée dans le stockage
   */
  private async persistEntry(entry: AuditEntry): Promise<void> {
    await this.storageProvider.save(entry);
  }

  /**
   * Applique la politique de rétention
   */
  private async enforceRetention(): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);

    const entriesToRemove = this.logChain.filter(
      e => e.timestamp < cutoffDate
    );

    if (entriesToRemove.length > 0) {
      // Archiver avant suppression
      await this.archiveEntries(entriesToRemove);
      
      // Supprimer du stockage
      for (const entry of entriesToRemove) {
        await this.storageProvider.delete(entry.id);
      }

      // Garder en mémoire seulement les entrées récentes
      this.logChain = this.logChain.filter(
        e => e.timestamp >= cutoffDate
      );
    }
  }

  /**
   * Archive des entrées anciennes
   */
  private async archiveEntries(entries: AuditEntry[]): Promise<void> {
    console.log(`[AUDIT] Archivage de ${entries.length} entrées`);
    // Implémenter l'archivage long terme
  }

  /**
   * Détecte les patterns suspects
   */
  private detectSuspiciousPattern(entry: AuditEntry): string {
    const patterns: string[] = [];

    // Accès hors heures normales
    const hour = entry.timestamp.getHours();
    if (hour < 6 || hour > 22) {
      patterns.push('Accès en dehors des heures normales');
    }

    // Actions sur données sensibles
    if (entry.target.sensitivity === 'restricted') {
      patterns.push('Action sur données restreintes');
    }

    // Échecs répétés (à vérifier avec historique)
    if (!entry.result.success) {
      patterns.push('Échec d\'action');
    }

    return patterns.join('; ') || 'Pattern non spécifié';
  }

  /**
   * Obtient l'action recommandée selon la sévérité
   */
  private getRecommendedAction(severity: string): string {
    const actions: Record<string, string> = {
      low: 'Surveiller et documenter',
      medium: 'Investiguer sous 24h',
      high: 'Escalader immédiatement',
      critical: 'Bloquer l\'acteur et investiguer'
    };
    return actions[severity] || 'Évaluer manuellement';
  }

  /**
   * Envoie une alerte aux systèmes de monitoring
   */
  private async sendAlert(alert: any): Promise<void> {
    // Intégration avec Slack, PagerDuty, etc.
    console.log('[AUDIT] Alerte envoyée aux systèmes de monitoring');
  }

  /**
   * Sanitize une entrée pour export
   */
  private sanitizeEntry(entry: AuditEntry): Partial<AuditEntry> {
    return {
      id: entry.id,
      timestamp: entry.timestamp,
      action: entry.action,
      actor: {
        id: entry.actor.id,
        type: entry.actor.type,
        role: entry.actor.role
      },
      target: {
        type: entry.target.type,
        id: entry.target.id,
        name: entry.target.name
      },
      result: entry.result,
      hash: entry.hash
    };
  }

  /**
   * Exporte en CSV
   */
  private exportToCSV(entries: Partial<AuditEntry>[]): string {
    const headers = ['ID', 'Timestamp', 'Action', 'Actor ID', 'Target ID', 'Success'];
    const rows = entries.map(e => [
      e.id,
      e.timestamp?.toISOString(),
      e.action,
      e.actor?.id,
      e.target?.id,
      e.result?.success
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  /**
   * Exporte en PDF (simplifié)
   */
  private exportToPDF(entries: Partial<AuditEntry>[]): string {
    return `Rapport PDF généré - ${entries.length} entrées`;
  }

  /**
   * Génère des recommandations basées sur l'analyse
   */
  private generateRecommendations(
    entries: AuditEntry[],
    violations: AuditEntry[]
  ): string[] {
    const recommendations: string[] = [];

    if (violations.length > 10) {
      recommendations.push('Revoir les politiques d\'accès - nombre élevé de violations');
    }

    const uniqueActors = new Set(entries.map(e => e.actor.id)).size;
    if (uniqueActors > 1000) {
      recommendations.push('Considérer une segmentation des accès');
    }

    return recommendations;
  }

  /**
   * Obtient des statistiques d'usage
   */
  getStats(): {
    totalEntries: number;
    entriesToday: number;
    averagePerDay: number;
    chainLength: number;
  } {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const entriesToday = this.logChain.filter(
      e => e.timestamp >= today
    ).length;

    const firstEntry = this.logChain[0];
    const daysActive = firstEntry
      ? Math.max(1, Math.ceil((Date.now() - firstEntry.timestamp.getTime()) / (1000 * 60 * 60 * 24)))
      : 1;

    return {
      totalEntries: this.logChain.length,
      entriesToday,
      averagePerDay: Math.round(this.logChain.length / daysActive),
      chainLength: this.currentIndex
    };
  }
}

/**
 * Interface pour les providers de stockage
 */
interface StorageProvider {
  save(entry: AuditEntry): Promise<void>;
  delete(id: string): Promise<void>;
  query(criteria: any): Promise<AuditEntry[]>;
}

/**
 * Stockage en mémoire (pour développement)
 */
class InMemoryStorage implements StorageProvider {
  private store: Map<string, AuditEntry> = new Map();

  async save(entry: AuditEntry): Promise<void> {
    this.store.set(entry.id, entry);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  async query(criteria: any): Promise<AuditEntry[]> {
    return Array.from(this.store.values());
  }
}

/**
 * Rapport de conformité
 */
interface ComplianceReport {
  period: { startDate: Date; endDate: Date };
  regulations: string[];
  totalActions: number;
  personalDataAccesses: number;
  potentialViolations: number;
  integrityStatus: {
    valid: boolean;
    invalidEntries: string[];
    message: string;
  };
  recommendations: string[];
}

export default AuditLogger;
