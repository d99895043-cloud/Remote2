/**
 * PartnerMatchmaker - Correspondance de partenaires symbiotiques
 * Trouve les meilleures synergies pour collaborations
 * 
 * @module modules-v6/consciousness-market
 */

import { EventEmitter } from 'events';

export interface PartnerProfile {
  id: string;
  name: string;
  strengths: string[];
  weaknesses: string[];
  goals: string[];
  values: string[];
  availability: number; // 0-1
  trustScore: number; // 0-1
}

export interface CompatibilityScore {
  overall: number;
  dimensions: {
    complementary: number;
    alignment: number;
    trust: number;
    availability: number;
  };
  recommendations: string[];
}

export interface MatchResult {
  partner1Id: string;
  partner2Id: string;
  compatibility: CompatibilityScore;
  synergyOpportunities: string[];
  potentialRisks: string[];
}

export class PartnerMatchmaker extends EventEmitter {
  private profiles: Map<string, PartnerProfile>;
  private matches: Map<string, MatchResult[]>;

  constructor() {
    super();
    this.profiles = new Map();
    this.matches = new Map();
  }

  /**
   * Enregistre un profil de partenaire
   */
  registerPartner(profile: PartnerProfile): void {
    this.profiles.set(profile.id, profile);
    this.matches.set(profile.id, []);
    this.emit('partner:registered', { partnerId: profile.id });
    console.log(`[PartnerMatchmaker] Partenaire enregistré: ${profile.name}`);
  }

  /**
   * Trouve les meilleurs matchs pour un partenaire
   */
  findMatches(partnerId: string, limit: number = 5): MatchResult[] {
    const seeker = this.profiles.get(partnerId);
    if (!seeker) {
      throw new Error(`Partenaire ${partnerId} non trouvé`);
    }

    const results: MatchResult[] = [];

    for (const [candidateId, candidate] of this.profiles.entries()) {
      if (candidateId === partnerId) continue;

      const compatibility = this.calculateCompatibility(seeker, candidate);
      
      if (compatibility.overall < 0.5) continue; // Seuil minimum

      const result: MatchResult = {
        partner1Id: partnerId,
        partner2Id: candidateId,
        compatibility,
        synergyOpportunities: this.identifySynergies(seeker, candidate),
        potentialRisks: this.identifyRisks(seeker, candidate)
      };

      results.push(result);
    }

    // Tri par compatibilité décroissante
    results.sort((a, b) => b.compatibility.overall - a.compatibility.overall);

    const topMatches = results.slice(0, limit);
    
    // Stockage des matchs
    const existingMatches = this.matches.get(partnerId) || [];
    this.matches.set(partnerId, [...existingMatches, ...topMatches]);

    this.emit('matches:found', { partnerId, count: topMatches.length });
    return topMatches;
  }

  /**
   * Calcule la compatibilité entre deux partenaires
   */
  private calculateCompatibility(p1: PartnerProfile, p2: PartnerProfile): CompatibilityScore {
    const complementary = this.calculateComplementarity(p1, p2);
    const alignment = this.calculateAlignment(p1, p2);
    const trust = (p1.trustScore + p2.trustScore) / 2;
    const availability = (p1.availability + p2.availability) / 2;

    const weights = {
      complementary: 0.35,
      alignment: 0.30,
      trust: 0.20,
      availability: 0.15
    };

    const overall = (
      complementary * weights.complementary +
      alignment * weights.alignment +
      trust * weights.trust +
      availability * weights.availability
    );

    const recommendations = this.generateRecommendations(p1, p2, {
      complementary,
      alignment,
      trust,
      availability
    });

    return {
      overall: parseFloat(overall.toFixed(3)),
      dimensions: {
        complementary: parseFloat(complementary.toFixed(3)),
        alignment: parseFloat(alignment.toFixed(3)),
        trust: parseFloat(trust.toFixed(3)),
        availability: parseFloat(availability.toFixed(3))
      },
      recommendations
    };
  }

  /**
   * Calcule la complémentarité (forces/faiblesses)
   */
  private calculateComplementarity(p1: PartnerProfile, p2: PartnerProfile): number {
    let score = 0;
    let comparisons = 0;

    // Les forces de l'un compensent les faiblesses de l'autre
    for (const weakness of p1.weaknesses) {
      if (p2.strengths.some(s => s.toLowerCase().includes(weakness.toLowerCase()))) {
        score += 1;
      }
      comparisons++;
    }

    for (const weakness of p2.weaknesses) {
      if (p1.strengths.some(s => s.toLowerCase().includes(weakness.toLowerCase()))) {
        score += 1;
      }
      comparisons++;
    }

    return comparisons > 0 ? score / comparisons : 0.5;
  }

  /**
   * Calcule l'alignement (valeurs/objectifs communs)
   */
  private calculateAlignment(p1: PartnerProfile, p2: PartnerProfile): number {
    const valueIntersection = p1.values.filter(v => p2.values.includes(v));
    const goalIntersection = p1.goals.filter(g => p2.goals.includes(g));

    const valueScore = valueIntersection.length / Math.max(p1.values.length, p2.values.length);
    const goalScore = goalIntersection.length / Math.max(p1.goals.length, p2.goals.length);

    return (valueScore + goalScore) / 2;
  }

  /**
   * Identifie les opportunités de synergie
   */
  private identifySynergies(p1: PartnerProfile, p2: PartnerProfile): string[] {
    const synergies: string[] = [];

    // Forces combinées
    const commonStrengths = p1.strengths.filter(s => p2.strengths.includes(s));
    if (commonStrengths.length > 0) {
      synergies.push(`Expertise partagée: ${commonStrengths.join(', ')}`);
    }

    // Complémentarité
    for (const weakness of p1.weaknesses.slice(0, 2)) {
      const matchingStrength = p2.strengths.find(s => 
        s.toLowerCase().includes(weakness.toLowerCase())
      );
      if (matchingStrength) {
        synergies.push(`${p2.name} compense: ${weakness}`);
      }
    }

    // Objectifs communs
    const commonGoals = p1.goals.filter(g => p2.goals.includes(g));
    if (commonGoals.length > 0) {
      synergies.push(`Objectifs alignés: ${commonGoals.join(', ')}`);
    }

    return synergies;
  }

  /**
   * Identifie les risques potentiels
   */
  private identifyRisks(p1: PartnerProfile, p2: PartnerProfile): string[] {
    const risks: string[] = [];

    // Faiblesses communes
    const commonWeaknesses = p1.weaknesses.filter(w => p2.weaknesses.includes(w));
    if (commonWeaknesses.length > 0) {
      risks.push(`Faiblesses partagées: ${commonWeaknesses.join(', ')}`);
    }

    // Conflits de valeurs
    const conflictingValues = p1.values.filter(v => 
      p2.values.some(v2 => v2 !== v && !p1.values.includes(v2))
    );
    if (conflictingValues.length > 2) {
      risks.push('Divergence de valeurs potentielles');
    }

    // Disponibilité faible
    if ((p1.availability + p2.availability) / 2 < 0.4) {
      risks.push('Disponibilité limitée des deux côtés');
    }

    // Trust score faible
    if (Math.min(p1.trustScore, p2.trustScore) < 0.5) {
      risks.push('Niveau de confiance à établir');
    }

    return risks;
  }

  /**
   * Génère des recommandations
   */
  private generateRecommendations(
    p1: PartnerProfile,
    p2: PartnerProfile,
    scores: { complementary: number; alignment: number; trust: number; availability: number }
  ): string[] {
    const recommendations: string[] = [];

    if (scores.complementary > 0.7) {
      recommendations.push('Excellente complémentarité - idéal pour collaboration opérationnelle');
    }

    if (scores.alignment > 0.7) {
      recommendations.push('Fort alignement de valeurs - partenariat stratégique recommandé');
    }

    if (scores.trust < 0.5) {
      recommendations.push('Établir d\'abord une relation de confiance progressive');
    }

    if (scores.availability < 0.5) {
      recommendations.push('Définir des engagements clairs sur la disponibilité');
    }

    return recommendations;
  }

  /**
   * Obtient l'historique des matchs
   */
  getMatchHistory(partnerId: string): MatchResult[] {
    return this.matches.get(partnerId) || [];
  }

  /**
   * Statistiques du matchmaker
   */
  getStats(): object {
    const allMatches = Array.from(this.matches.values()).flat();
    const avgCompatibility = allMatches.length > 0
      ? allMatches.reduce((sum, m) => sum + m.compatibility.overall, 0) / allMatches.length
      : 0;

    return {
      totalPartners: this.profiles.size,
      totalMatches: allMatches.length,
      averageCompatibility: avgCompatibility.toFixed(3),
      partners: Array.from(this.profiles.values()).map(p => ({
        id: p.id,
        name: p.name,
        matchesCount: this.matches.get(p.id)?.length || 0
      }))
    };
  }
}

export default PartnerMatchmaker;
