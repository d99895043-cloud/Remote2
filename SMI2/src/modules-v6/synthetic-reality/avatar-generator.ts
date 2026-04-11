/**
 * Avatar Generator - Générateur d'avatars synthétiques
 * Crée des identités virtuelles réalistes pour la réalité synthétique
 */

interface AvatarProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  nationality: string;
  occupation: string;
  interests: string[];
  personality: PersonalityTraits;
  appearance: AppearanceTraits;
  backstory: string;
  createdAt: number;
}

interface PersonalityTraits {
  openness: number; // 0-1
  conscientiousness: number; // 0-1
  extraversion: number; // 0-1
  agreeableness: number; // 0-1
  neuroticism: number; // 0-1
}

interface AppearanceTraits {
  hairColor: string;
  eyeColor: string;
  height: number; // cm
  build: string;
  style: string;
  distinctiveFeatures: string[];
}

export class AvatarGenerator {
  private firstNameLists: Record<string, string[]>;
  private lastNameLists: Record<string, string[]>;
  private occupations: string[];
  private interests: string[];
  private styles: string[];

  constructor() {
    this.firstNameLists = {
      FR: ['Marie', 'Jean', 'Pierre', 'Sophie', 'Lucas', 'Emma', 'Thomas', 'Léa', 'Nicolas', 'Chloé'],
      US: ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth'],
      DE: ['Hans', 'Anna', 'Klaus', 'Petra', 'Wolfgang', 'Sabine', 'Jürgen', 'Monika', 'Stefan', 'Andrea'],
      JP: ['Yuki', 'Sakura', 'Haruto', 'Hina', 'Sota', 'Ichigo', 'Ren', 'Mio', 'Kaito', 'Yui'],
    };

    this.lastNameLists = {
      FR: ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau'],
      US: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'],
      DE: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann'],
      JP: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato'],
    };

    this.occupations = [
      'Designer', 'Développeur', 'Artiste', 'Entrepreneur', 'Consultant',
      'Photographe', 'Rédacteur', 'Marketeur', 'Architecte', 'Musicien',
      'Chercheur', 'Professeur', 'Ingénieur', 'Médecin', 'Avocat',
    ];

    this.interests = [
      'Technologie', 'Art', 'Voyage', 'Cuisine', 'Sport', 'Musique',
      'Lecture', 'Cinéma', 'Jeux vidéo', 'Nature', 'Mode', 'Histoire',
      'Science', 'Photographie', 'Yoga', 'Danse', 'Écriture',
    ];

    this.styles = [
      'Casual', 'Formel', 'Sportif', 'Bohème', 'Minimaliste',
      'Vintage', 'Streetwear', 'Élégant', 'Alternatif', 'Classique',
    ];
  }

  /**
   * Génère un nouvel avatar
   */
  generate(options?: Partial<{ nationality: string; ageRange: [number, number] }>): AvatarProfile {
    const nationality = options?.nationality || this.randomChoice(Object.keys(this.firstNameLists));
    const ageRange = options?.ageRange || [18, 65];
    
    const age = Math.floor(Math.random() * (ageRange[1] - ageRange[0] + 1)) + ageRange[0];
    const gender = Math.random() > 0.5 ? 'M' : 'F';
    
    const firstNames = this.firstNameLists[nationality as keyof typeof this.firstNameLists] || this.firstNameLists.US;
    const lastNames = this.lastNameLists[nationality as keyof typeof this.lastNameLists] || this.lastNameLists.US;

    const profile: AvatarProfile = {
      id: `avatar-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${this.randomChoice(firstNames)} ${this.randomChoice(lastNames)}`,
      age,
      gender,
      nationality: nationality as string,
      occupation: this.randomChoice(this.occupations),
      interests: this.generateInterests(),
      personality: this.generatePersonality(),
      appearance: this.generateAppearance(),
      backstory: this.generateBackstory(nationality, age, gender),
      createdAt: Date.now(),
    };

    return profile;
  }

  /**
   * Génère des intérêts aléatoires
   */
  private generateInterests(): string[] {
    const count = Math.floor(Math.random() * 4) + 2; // 2-5 intérêts
    const shuffled = [...this.interests].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * Génère des traits de personnalité
   */
  private generatePersonality(): PersonalityTraits {
    return {
      openness: Math.random(),
      conscientiousness: Math.random(),
      extraversion: Math.random(),
      agreeableness: Math.random(),
      neuroticism: Math.random(),
    };
  }

  /**
   * Génère l'apparence physique
   */
  private generateAppearance(): AppearanceTraits {
    const hairColors = ['Noir', 'Blond', 'Brun', 'Roux', 'Gris', 'Blanc'];
    const eyeColors = ['Marron', 'Bleu', 'Vert', 'Noisette', 'Gris', 'Noir'];
    const builds = ['Mince', 'Athlétique', 'Normal', 'Robuste', 'Grand'];
    const features = [
      'Cicatrices discrètes', 'Taches de rousseur', 'Barbe', 'Lunettes',
      'Tatouages', 'Piercings', 'Cheveux longs', 'Cheveux courts',
    ];

    return {
      hairColor: this.randomChoice(hairColors),
      eyeColor: this.randomChoice(eyeColors),
      height: Math.floor(Math.random() * 40) + 155, // 155-195 cm
      build: this.randomChoice(builds),
      style: this.randomChoice(this.styles),
      distinctiveFeatures: this.generateDistinctiveFeatures(),
    };
  }

  /**
   * Génère des caractéristiques distinctives
   */
  private generateDistinctiveFeatures(): string[] {
    const count = Math.floor(Math.random() * 3);
    const shuffled = [...this.appearanceDistinctiveFeatures()].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  private appearanceDistinctiveFeatures(): string[] {
    return [
      'Cicatrices discrètes', 'Taches de rousseur', 'Barbe fournie',
      'Lunettes stylées', 'Tatouages artistiques', 'Piercings discrets',
      'Cheveux colorés', 'Regard intense', 'Sourire chaleureux',
    ];
  }

  /**
   * Génère une histoire de fond
   */
  private generateBackstory(nationality: string, age: number, gender: string): string {
    const intros = [
      `Originaire de ${nationality},`,
      `Né(e) et élevé(e) en ${nationality},`,
      `Résidant en ${nationality},`,
    ];

    const careerPhases = [
      `a commencé sa carrière dans la tech`,
      `s'est tourné vers l'art après des études scientifiques`,
      `a voyagé à travers le monde avant de se stabiliser`,
      `est passionné par l'innovation depuis son plus jeune âge`,
    ];

    const motivations = [
      `cherche à créer un impact positif`,
      `souhaite explorer les frontières du possible`,
      `aspire à inspirer les autres`,
      `veut laisser une empreinte durable`,
    ];

    return `${this.randomChoice(intros)} ${age} ans, ${this.randomChoice(careerPhases)}. Aujourd'hui, ${this.randomChoice(motivations)}.`;
  }

  /**
   * Choix aléatoire dans une liste
   */
  private randomChoice<T>(list: T[]): T {
    return list[Math.floor(Math.random() * list.length)];
  }

  /**
   * Génère plusieurs avatars
   */
  generateBatch(count: number, options?: Parameters<typeof this.generate>[0]): AvatarProfile[] {
    return Array.from({ length }, () => this.generate(options));
  }

  /**
   * Personnalise un avatar existant
   */
  customize(profile: AvatarProfile, updates: Partial<AvatarProfile>): AvatarProfile {
    return { ...profile, ...updates };
  }

  /**
   * Valide la cohérence d'un avatar
   */
  validate(profile: AvatarProfile): { valid: boolean; issues: string[] } {
    const issues: string[] = [];

    if (profile.age < 0 || profile.age > 120) {
      issues.push('Âge invalide');
    }

    if (!profile.name || profile.name.trim().length === 0) {
      issues.push('Nom requis');
    }

    if (profile.interests.length === 0) {
      issues.push('Au moins un intérêt requis');
    }

    const personality = profile.personality;
    const traits = [
      personality.openness,
      personality.conscientiousness,
      personality.extraversion,
      personality.agreeableness,
      personality.neuroticism,
    ];

    for (const trait of traits) {
      if (trait < 0 || trait > 1) {
        issues.push('Traits de personnalité doivent être entre 0 et 1');
        break;
      }
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }
}
