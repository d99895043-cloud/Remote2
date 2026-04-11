/**
 * Fingerprint Spoofer - Usurpation d'empreinte numérique
 * Modifie les signatures uniques des appareils pour éviter le tracking
 */

export interface DeviceFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  canvasHash: string;
  webglHash: string;
  fonts: string[];
}

export interface SpoofProfile {
  id: string;
  fingerprint: DeviceFingerprint;
  createdAt: number;
  lastUsed: number;
  usageCount: number;
}

export class FingerprintSpoofer {
  private activeProfile: SpoofProfile | null;
  private profileHistory: SpoofProfile[];

  constructor() {
    this.activeProfile = null;
    this.profileHistory = [];
  }

  /**
   * Génère une empreinte numérique réaliste et unique
   */
  generateFingerprint(options?: {
    targetPlatform?: 'windows' | 'macos' | 'linux' | 'android' | 'ios';
    targetBrowser?: 'chrome' | 'firefox' | 'safari' | 'edge';
    realismLevel?: 'low' | 'medium' | 'high';
  }): DeviceFingerprint {
    const platform = options?.targetPlatform || this.randomChoice(['windows', 'macos', 'linux']);
    const browser = options?.targetBrowser || this.randomChoice(['chrome', 'firefox', 'safari']);
    
    const userAgent = this.generateUserAgent(platform, browser);
    const resolution = this.getScreenResolution(platform);
    const timezone = this.getTimezone();
    const language = this.getLanguage();
    const hardware = this.getHardwareSpecs(platform);

    return {
      userAgent,
      screenResolution: resolution,
      timezone,
      language,
      platform: this.getPlatformString(platform),
      hardwareConcurrency: hardware.cores,
      deviceMemory: hardware.memory,
      canvasHash: this.generateCanvasHash(),
      webglHash: this.generateWebGLHash(),
      fonts: this.getCommonFonts(platform)
    };
  }

  private generateUserAgent(platform: string, browser: string): string {
    const versions: Record<string, string> = {
      chrome: `${100 + Math.floor(Math.random() * 20)}.0.${Math.floor(Math.random() * 5000)}.${Math.floor(Math.random() * 200)}`,
      firefox: `${90 + Math.floor(Math.random() * 20)}.0`,
      safari: `605.1.${Math.floor(Math.random() * 15)}`,
      edge: `${100 + Math.floor(Math.random() * 10)}.0.${Math.floor(Math.random() * 2000)}.0`
    };

    const baseAgents: Record<string, Record<string, string>> = {
      windows: {
        chrome: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${versions.chrome} Safari/537.36`,
        firefox: `Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:${versions.firefox}) Gecko/20100101 Firefox/${versions.firefox}`,
        edge: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${versions.chrome} Safari/537.36 Edg/${versions.edge}`
      },
      macos: {
        chrome: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${versions.chrome} Safari/537.36`,
        firefox: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:${versions.firefox}) Gecko/20100101 Firefox/${versions.firefox}`,
        safari: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.${Math.floor(Math.random() * 5)} Safari/605.1.15`
      },
      linux: {
        chrome: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${versions.chrome} Safari/537.36`,
        firefox: `Mozilla/5.0 (X11; Linux x86_64; rv:${versions.firefox}) Gecko/20100101 Firefox/${versions.firefox}`
      }
    };

    return baseAgents[platform]?.[browser] || baseAgents.windows.chrome;
  }

  private getScreenResolution(platform: string): string {
    const resolutions: Record<string, string[]> = {
      windows: ['1920x1080', '2560x1440', '1366x768', '3840x2160'],
      macos: ['2560x1600', '2880x1800', '1920x1080'],
      linux: ['1920x1080', '2560x1440', '1366x768'],
      android: ['1080x2340', '1440x3200', '1080x2400'],
      ios: ['1170x2532', '1284x2778', '828x1792']
    };
    return this.randomChoice(resolutions[platform] || resolutions.windows);
  }

  private getTimezone(): string {
    const timezones = [
      'America/New_York', 'America/Los_Angeles', 'Europe/London',
      'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Shanghai',
      'Australia/Sydney', 'America/Sao_Paulo'
    ];
    return this.randomChoice(timezones);
  }

  private getLanguage(): string {
    const languages = ['en-US', 'en-GB', 'fr-FR', 'de-DE', 'es-ES', 'ja-JP', 'zh-CN'];
    return this.randomChoice(languages);
  }

  private getHardwareSpecs(platform: string): { cores: number; memory: number } {
    const coreOptions = [4, 6, 8, 12, 16];
    const memoryOptions = [4, 8, 16, 32];
    
    return {
      cores: this.randomChoice(coreOptions),
      memory: this.randomChoice(memoryOptions)
    };
  }

  private getPlatformString(platform: string): string {
    const platforms: Record<string, string> = {
      windows: 'Win32',
      macos: 'MacIntel',
      linux: 'Linux x86_64',
      android: 'Linux armv8l',
      ios: 'iPhone'
    };
    return platforms[platform] || 'Win32';
  }

  private generateCanvasHash(): string {
    // Simulation d'un hash canvas unique
    const chars = '0123456789abcdef';
    let hash = '';
    for (let i = 0; i < 32; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    return hash;
  }

  private generateWebGLHash(): string {
    // Simulation d'un hash WebGL unique
    const chars = '0123456789abcdef';
    let hash = '';
    for (let i = 0; i < 64; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    return hash;
  }

  private getCommonFonts(platform: string): string[] {
    const baseFonts = ['Arial', 'Times New Roman', 'Courier New', 'Georgia', 'Verdana'];
    const platformFonts: Record<string, string[]> = {
      windows: ['Calibri', 'Cambria', 'Consolas', 'Segoe UI'],
      macos: ['Helvetica', 'San Francisco', 'Menlo', 'Geneva'],
      linux: ['DejaVu Sans', 'Liberation Sans', 'Ubuntu']
    };
    return [...baseFonts, ...(platformFonts[platform] || [])];
  }

  /**
   * Applique un profil de spoofing
   */
  applyProfile(profile: SpoofProfile): void {
    this.activeProfile = profile;
    profile.lastUsed = Date.now();
    profile.usageCount++;
  }

  /**
   * Crée un nouveau profil de spoofing
   */
  createProfile(options?: any): SpoofProfile {
    const fingerprint = this.generateFingerprint(options);
    
    const profile: SpoofProfile = {
      id: `profile-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      fingerprint,
      createdAt: Date.now(),
      lastUsed: Date.now(),
      usageCount: 0
    };

    this.profileHistory.push(profile);
    return profile;
  }

  /**
   * Retourne le profil actif
   */
  getActiveProfile(): SpoofProfile | null {
    return this.activeProfile;
  }

  /**
   * Random choice helper
   */
  private randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Statistiques des profils
   */
  getStats(): {
    totalProfiles: number;
    activeProfileId: string | null;
    avgUsagePerProfile: number;
  } {
    const totalUsage = this.profileHistory.reduce((sum, p) => sum + p.usageCount, 0);
    return {
      totalProfiles: this.profileHistory.length,
      activeProfileId: this.activeProfile?.id || null,
      avgUsagePerProfile: this.profileHistory.length > 0 ? totalUsage / this.profileHistory.length : 0
    };
  }

  /**
   * Méthodes de spoofing spécifiques aux plateformes
   */
  async spoofTikTokFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'tiktok', deviceType: 'mobile' });
  }

  async spoofInstagramFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'instagram', deviceType: 'mobile' });
  }

  async spoofTwitterFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'twitter', deviceType: 'desktop' });
  }

  async spoofLinkedInFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'linkedin', deviceType: 'desktop' });
  }

  async spoofFacebookFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'facebook', deviceType: 'desktop' });
  }

  async spoofYouTubeFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'youtube', deviceType: 'desktop' });
  }

  async spoofPinterestFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'pinterest', deviceType: 'desktop' });
  }

  async spoofSnapchatFingerprint(): Promise<SpoofProfile> {
    return this.createProfile({ platform: 'snapchat', deviceType: 'mobile' });
  }
}
