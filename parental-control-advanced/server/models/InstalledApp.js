const mongoose = require('mongoose');

const installedAppSchema = new mongoose.Schema({
  deviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true,
  },
  
  // Informations de l'application
  packageName: {
    type: String,
    required: true,
    index: true,
  },
  appName: {
    type: String,
    required: true,
  },
  version: {
    type: String,
    required: true,
  },
  versionCode: Number,
  
  // Métadonnées
  category: {
    type: String,
    enum: ['social', 'messaging', 'game', 'productivity', 'entertainment', 'education', 'shopping', 'finance', 'health', 'dating', 'adult', 'gambling', 'unknown'],
    default: 'unknown',
  },
  developer: String,
  installSource: {
    type: String,
    enum: ['play_store', 'app_store', 'amazon', 'fdroid', 'apk_file', 'unknown'],
  },
  
  // Permissions demandées
  permissions: [{
    name: String,
    level: {
      type: String,
      enum: ['normal', 'dangerous', 'signature', 'system'],
    },
    granted: {
      type: Boolean,
      default: true,
    },
  }],
  
  // Statistiques d'utilisation
  usageStats: {
    totalTimeMs: { type: Number, default: 0 },
    lastUsed: Date,
    launchCount: { type: Number, default: 0 },
    foregroundTimeToday: { type: Number, default: 0 }, // ms
    notificationsCount: { type: Number, default: 0 },
    dataUsageBytes: { type: Number, default: 0 },
    batteryUsagePercent: { type: Number, default: 0 },
  },
  
  // État
  isEnabled: {
    type: Boolean,
    default: true,
  },
  isSystemApp: {
    type: Boolean,
    default: false,
  },
  isUpdated: {
    type: Boolean,
    default: true,
  },
  
  // Dates
  installedAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: Date,
  uninstalledAt: Date,
  
  // Risques détectés
  riskAnalysis: {
    isRisky: { type: Boolean, default: false },
    riskScore: { type: Number, min: 0, max: 100, default: 0 },
    riskFactors: [{
      type: String,
      enum: [
        'excessive_permissions',
        'known_malware',
        'data_harvesting',
        'inappropriate_content',
        'addictive_design',
        'location_tracking',
        'microphone_access',
        'camera_access',
        'contacts_access',
        'sms_access',
        'call_access',
        'background_activity',
        'network_abuse',
      ],
    }],
    detectedAt: Date,
  },
  
  // Contrôle parental
  parentalControl: {
    isBlocked: { type: Boolean, default: false },
    blockedAt: Date,
    blockReason: String,
    timeLimitMinutes: Number, // Limite de temps quotidienne
    allowedTimeWindows: [{
      dayOfWeek: { type: Number, min: 0, max: 6 }, // 0 = Dimanche
      startTime: String, // Format "HH:mm"
      endTime: String,
    }],
    contentRating: {
      type: String,
      enum: ['E', 'E10+', 'T', 'M', 'AO'],
    },
    requiresApproval: { type: Boolean, default: false },
  },
}, {
  timestamps: true,
});

// Index composites
installedAppSchema.index({ deviceId: 1, packageName: 1 }, { unique: true });
installedAppSchema.index({ deviceId: 1, 'usageStats.lastUsed': -1 });
installedAppSchema.index({ 'riskAnalysis.isRisky': 1 });
installedAppSchema.index({ 'parentalControl.isBlocked': 1 });

// Méthode pour calculer le score de risque
installedAppSchema.methods.calculateRiskScore = function() {
  let score = 0;
  const factors = [];
  
  // Vérifier les permissions dangereuses
  const dangerousPermissions = this.permissions.filter(p => 
    p.level === 'dangerous' && p.granted
  );
  if (dangerousPermissions.length > 5) {
    score += 20;
    factors.push('excessive_permissions');
  }
  
  // Applications sensibles
  const sensitiveCategories = ['adult', 'gambling', 'dating'];
  if (sensitiveCategories.includes(this.category)) {
    score += 30;
    factors.push('inappropriate_content');
  }
  
  // Accès aux données personnelles
  const hasSmsAccess = this.permissions.some(p => p.name.includes('SMS') && p.granted);
  const hasCallAccess = this.permissions.some(p => p.name.includes('CALL') && p.granted);
  const hasContactsAccess = this.permissions.some(p => p.name.includes('CONTACT') && p.granted);
  const hasLocationAccess = this.permissions.some(p => p.name.includes('LOCATION') && p.granted);
  const hasMicAccess = this.permissions.some(p => p.name.includes('RECORD_AUDIO') && p.granted);
  const hasCameraAccess = this.permissions.some(p => p.name.includes('CAMERA') && p.granted);
  
  if (hasSmsAccess) { score += 15; factors.push('sms_access'); }
  if (hasCallAccess) { score += 15; factors.push('call_access'); }
  if (hasContactsAccess) { score += 10; factors.push('contacts_access'); }
  if (hasLocationAccess) { score += 10; factors.push('location_tracking'); }
  if (hasMicAccess) { score += 15; factors.push('microphone_access'); }
  if (hasCameraAccess) { score += 10; factors.push('camera_access'); }
  
  // Activité en arrière-plan excessive
  if (this.usageStats.foregroundTimeToday < 10000 && this.usageStats.dataUsageBytes > 1000000) {
    score += 20;
    factors.push('background_activity');
  }
  
  this.riskAnalysis.riskScore = Math.min(score, 100);
  this.riskAnalysis.riskFactors = [...new Set(factors)];
  this.riskAnalysis.isRisky = score >= 50;
  this.riskAnalysis.detectedAt = new Date();
  
  return this.riskAnalysis;
};

// Méthode pour vérifier si l'app peut être utilisée maintenant
installedAppSchema.methods.canBeUsedNow = function() {
  if (this.parentalControl.isBlocked) {
    return { allowed: false, reason: 'blocked' };
  }
  
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  // Vérifier les fenêtres de temps autorisées
  if (this.parentalControl.allowedTimeWindows && this.parentalControl.allowedTimeWindows.length > 0) {
    const allowedWindow = this.parentalControl.allowedTimeWindows.find(w => 
      w.dayOfWeek === dayOfWeek && 
      currentTime >= w.startTime && 
      currentTime <= w.endTime
    );
    
    if (!allowedWindow) {
      return { allowed: false, reason: 'outside_allowed_time' };
    }
  }
  
  // Vérifier la limite de temps quotidienne
  if (this.parentalControl.timeLimitMinutes) {
    const usedMinutes = Math.floor(this.usageStats.foregroundTimeToday / 60000);
    if (usedMinutes >= this.parentalControl.timeLimitMinutes) {
      return { allowed: false, reason: 'time_limit_exceeded' };
    }
  }
  
  return { allowed: true };
};

module.exports = mongoose.model('InstalledApp', installedAppSchema);
