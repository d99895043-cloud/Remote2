/**
 * Bio Mimicry Engine - Simulation de comportements humains biologiques
 * Reproduit les micro-comportements humains pour éviter la détection bot
 */

export interface HumanBehaviorPattern {
  typingSpeed: number;
  typingVariance: number;
  mouseMovement: MousePattern;
  scrollBehavior: ScrollPattern;
  clickPatterns: ClickPattern;
  idleTime: IdlePattern;
}

export interface MousePattern {
  avgSpeed: number;
  acceleration: number;
  curvature: number;
  hesitationRate: number;
}

export interface ScrollPattern {
  avgDistance: number;
  velocity: number;
  directionChanges: number;
  pauseFrequency: number;
}

export interface ClickPattern {
  avgInterval: number;
  variance: number;
  doubleClickRate: number;
  rightClickRate: number;
}

export interface IdlePattern {
  minDuration: number;
  maxDuration: number;
  frequency: number;
}

export class BioMimicryEngine {
  private currentPattern: HumanBehaviorPattern | null;
  private behaviorHistory: HumanBehaviorPattern[];
  private sessionStartTime: number;

  constructor() {
    this.currentPattern = null;
    this.behaviorHistory = [];
    this.sessionStartTime = Date.now();
  }

  /**
   * Génère un pattern de comportement humain réaliste
   */
  generateHumanPattern(profile?: {
    ageGroup?: 'young' | 'adult' | 'senior';
    techLevel?: 'beginner' | 'intermediate' | 'expert';
    region?: 'north-america' | 'europe' | 'asia';
  }): HumanBehaviorPattern {
    const ageFactor = this.getAgeFactor(profile?.ageGroup);
    const techFactor = this.getTechFactor(profile?.techLevel);

    const pattern: HumanBehaviorPattern = {
      typingSpeed: this.generateTypingSpeed(ageFactor, techFactor),
      typingVariance: this.generateTypingVariance(),
      mouseMovement: this.generateMousePattern(ageFactor, techFactor),
      scrollBehavior: this.generateScrollPattern(ageFactor),
      clickPatterns: this.generateClickPattern(techFactor),
      idleTime: this.generateIdlePattern(ageFactor)
    };

    this.currentPattern = pattern;
    this.behaviorHistory.push(pattern);
    
    return pattern;
  }

  private getAgeFactor(ageGroup?: string): number {
    const factors: Record<string, number> = {
      young: 1.2,
      adult: 1.0,
      senior: 0.8
    };
    return factors[ageGroup || 'adult'];
  }

  private getTechFactor(techLevel?: string): number {
    const factors: Record<string, number> = {
      beginner: 0.8,
      intermediate: 1.0,
      expert: 1.3
    };
    return factors[techLevel || 'intermediate'];
  }

  private generateTypingSpeed(ageFactor: number, techFactor: number): number {
    const baseSpeed = 60; // WPM moyen
    const speed = baseSpeed * ageFactor * techFactor;
    const variance = Math.random() * 20 - 10;
    return Math.max(20, Math.min(120, speed + variance));
  }

  private generateTypingVariance(): number {
    // Les humains ont une variance naturelle dans leur frappe
    return 0.15 + Math.random() * 0.1;
  }

  private generateMousePattern(ageFactor: number, techFactor: number): MousePattern {
    return {
      avgSpeed: (400 + Math.random() * 200) * ageFactor,
      acceleration: 0.5 + Math.random() * 0.5,
      curvature: 0.3 + Math.random() * 0.4,
      hesitationRate: 0.1 + Math.random() * 0.15
    };
  }

  private generateScrollPattern(ageFactor: number): ScrollPattern {
    return {
      avgDistance: 100 + Math.random() * 200,
      velocity: (2 + Math.random() * 3) * ageFactor,
      directionChanges: Math.floor(3 + Math.random() * 5),
      pauseFrequency: 0.2 + Math.random() * 0.3
    };
  }

  private generateClickPattern(techFactor: number): ClickPattern {
    return {
      avgInterval: (300 + Math.random() * 500) / techFactor,
      variance: 0.2 + Math.random() * 0.2,
      doubleClickRate: 0.05 + Math.random() * 0.1,
      rightClickRate: 0.03 + Math.random() * 0.07
    };
  }

  private generateIdlePattern(ageFactor: number): IdlePattern {
    return {
      minDuration: 1000 * ageFactor,
      maxDuration: 30000 * ageFactor,
      frequency: 0.1 + Math.random() * 0.2
    };
  }

  /**
   * Simule un délai de frappe humain
   */
  simulateTypingDelay(charIndex: number, wordLength: number): number {
    if (!this.currentPattern) {
      this.generateHumanPattern();
    }

    const baseDelay = 60000 / (this.currentPattern!.typingSpeed * 2.5);
    const variance = baseDelay * this.currentPattern!.typingVariance;
    
    // Premières lettres plus lentes, accélère au milieu du mot
    const positionFactor = charIndex < wordLength / 2 ? 1.2 : 0.9;
    
    return baseDelay * positionFactor * (1 + (Math.random() * 2 - 1) * variance);
  }

  /**
   * Génère un mouvement de souris réaliste
   */
  generateMousePath(startX: number, startY: number, endX: number, endY: number): Array<{x: number; y: number; t: number}> {
    if (!this.currentPattern) {
      this.generateHumanPattern();
    }

    const path: Array<{x: number; y: number; t: number}> = [];
    const distance = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    const steps = Math.max(10, Math.floor(distance / 20));
    const totalTime = (distance / this.currentPattern!.mouseMovement.avgSpeed) * 1000;

    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      const time = progress * totalTime;
      
      // Courbe de Bézier pour simuler le mouvement naturel
      const curveOffset = Math.sin(progress * Math.PI) * this.currentPattern!.mouseMovement.curvature * 50;
      
      path.push({
        x: startX + (endX - startX) * progress + curveOffset * (Math.random() - 0.5),
        y: startY + (endY - startY) * progress + curveOffset * (Math.random() - 0.5),
        t: time
      });
    }

    return path;
  }

  /**
   * Simule un comportement de scroll humain
   */
  generateScrollBehavior(): { distance: number; velocity: number; pauses: number[] } {
    if (!this.currentPattern) {
      this.generateHumanPattern();
    }

    const distance = this.currentPattern!.scrollBehavior.avgDistance * (0.5 + Math.random());
    const velocity = this.currentPattern!.scrollBehavior.velocity * (0.8 + Math.random() * 0.4);
    
    const pauseCount = Math.floor(this.currentPattern!.scrollBehavior.directionChanges * Math.random());
    const pauses: number[] = [];
    for (let i = 0; i < pauseCount; i++) {
      pauses.push((i / pauseCount) * distance);
    }

    return { distance, velocity, pauses };
  }

  /**
   * Détermine si une période d'inactivité est naturelle
   */
  shouldGoIdle(): boolean {
    if (!this.currentPattern) {
      this.generateHumanPattern();
    }

    return Math.random() < this.currentPattern!.idleTime.frequency;
  }

  /**
   * Génère une durée d'inactivité réaliste
   */
  generateIdleDuration(): number {
    if (!this.currentPattern) {
      this.generateHumanPattern();
    }

    const { minDuration, maxDuration } = this.currentPattern!.idleTime;
    return minDuration + Math.random() * (maxDuration - minDuration);
  }

  /**
   * Retourne le pattern actuel
   */
  getCurrentPattern(): HumanBehaviorPattern | null {
    return this.currentPattern;
  }

  /**
   * Statistiques de session
   */
  getSessionStats(): {
    duration: number;
    patternsGenerated: number;
    avgTypingSpeed: number;
  } {
    const duration = Date.now() - this.sessionStartTime;
    const avgTypingSpeed = this.behaviorHistory.length > 0
      ? this.behaviorHistory.reduce((sum, p) => sum + p.typingSpeed, 0) / this.behaviorHistory.length
      : 0;

    return {
      duration,
      patternsGenerated: this.behaviorHistory.length,
      avgTypingSpeed
    };
  }
}
