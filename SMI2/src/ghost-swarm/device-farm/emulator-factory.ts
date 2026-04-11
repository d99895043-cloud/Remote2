/**
 * Device Farm - Emulator Factory
 * Génère des émulateurs de dispositifs avec empreintes uniques
 */

export interface DeviceFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  webglVendor: string;
  webglRenderer: string;
}

export class EmulatorFactory {
  private readonly userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
    'Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36',
    'Mozilla/5.0 (iPad; CPU OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15'
  ];

  private readonly platforms = ['Win32', 'MacIntel', 'iPhone', 'Linux armv81', 'iPad'];
  
  async generateFingerprint(): Promise<DeviceFingerprint> {
    const uaIndex = Math.floor(Math.random() * this.userAgents.length);
    
    return {
      userAgent: this.userAgents[uaIndex],
      screenResolution: this.getRandomResolution(),
      timezone: this.getRandomTimezone(),
      language: this.getRandomLanguage(),
      platform: this.platforms[uaIndex],
      webglVendor: 'Google Inc. (Intel)',
      webglRenderer: 'ANGLE (Intel, Intel(R) HD Graphics)'
    };
  }

  private getRandomResolution(): string {
    const resolutions = ['1920x1080', '1366x768', '2560x1440', '3840x2160', '1440x900'];
    return resolutions[Math.floor(Math.random() * resolutions.length)];
  }

  private getRandomTimezone(): string {
    const timezones = ['UTC', 'America/New_York', 'Europe/Paris', 'Asia/Tokyo', 'America/Los_Angeles'];
    return timezones[Math.floor(Math.random() * timezones.length)];
  }

  private getRandomLanguage(): string {
    const languages = ['en-US', 'fr-FR', 'ja-JP', 'de-DE', 'es-ES'];
    return languages[Math.floor(Math.random() * languages.length)];
  }
}
