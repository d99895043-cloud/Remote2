const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  // Informations de l'appareil
  deviceId: {
    type: String,
    required: [true, 'Le Device ID est requis'],
    unique: true,
    index: true,
  },
  name: {
    type: String,
    default: 'Appareil inconnu',
  },
  platform: {
    type: String,
    enum: ['android', 'ios'],
    required: [true, 'La plateforme est requise'],
  },
  
  // Enfant propriétaire
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: [true, 'L\'enfant est requis'],
  },
  
  // Informations matérielles
  manufacturer: String,
  model: String,
  osVersion: String,
  appVersion: String,
  sdkVersion: String,
  screenResolution: String,
  batteryLevel: Number,
  isCharging: Boolean,
  storageTotal: Number,
  storageFree: Number,
  ramTotal: Number,
  ramFree: Number,
  
  // Identifiants réseau
  ipAddress: String,
  macAddress: String,
  imei: {
    type: String,
    select: false,
  },
  androidId: String,
  idfa: String, // iOS Advertising ID
  
  // Connectivité
  networkType: {
    type: String,
    enum: ['wifi', 'cellular', 'ethernet', 'unknown'],
  },
  carrierName: String,
  wifiSSID: String,
  wifiBSSID: String,
  signalStrength: Number,
  
  // État de l'appareil
  status: {
    type: String,
    enum: ['online', 'offline', 'inactive', 'blocked'],
    default: 'offline',
  },
  lastSeen: Date,
  firstRegistered: {
    type: Date,
    default: Date.now,
  },
  
  // Permissions accordées
  permissions: {
    location: { type: Boolean, default: false },
    sms: { type: Boolean, default: false },
    calls: { type: Boolean, default: false },
    contacts: { type: Boolean, default: false },
    microphone: { type: Boolean, default: false },
    camera: { type: Boolean, default: false },
    storage: { type: Boolean, default: false },
    notifications: { type: Boolean, default: false },
    accessibility: { type: Boolean, default: false },
    deviceAdmin: { type: Boolean, default: false },
    usageStats: { type: Boolean, default: false },
    drawOverOtherApps: { type: Boolean, default: false },
    ignoreBatteryOptimizations: { type: Boolean, default: false },
  },
  
  // Mode furtif
  stealthMode: {
    enabled: { type: Boolean, default: false },
    hiddenIcon: { type: Boolean, default: false },
    fakeApp: {
      enabled: { type: Boolean, default: false },
      appName: String,
      appIcon: String,
    },
  },
  
  // Paramètres de surveillance
  surveillanceSettings: {
    realtimeEnabled: { type: Boolean, default: true },
    batchUpload: { type: Boolean, default: false },
    uploadOnWifiOnly: { type: Boolean, default: false },
    compressionEnabled: { type: Boolean, default: true },
    encryptionEnabled: { type: Boolean, default: true },
    dataUsageLimit: Number, // MB par jour
  },
  
  // Actions à distance en attente
  pendingActions: [{
    actionType: {
      type: String,
      enum: ['lock', 'unlock', 'block', 'ring', 'screenshot', 'record_audio', 'locate', 'wipe_data', 'restart', 'shutdown'],
    },
    params: Object,
    createdAt: { type: Date, default: Date.now },
    expiresAt: Date,
    status: {
      type: String,
      enum: ['pending', 'executed', 'failed', 'expired'],
      default: 'pending',
    },
    result: Object,
    executedAt: Date,
  }],
  
  // Alertes spécifiques à l'appareil
  alerts: {
    lowBattery: { type: Boolean, default: true, threshold: 20 },
    offline: { type: Boolean, default: true, timeoutMinutes: 30 },
    simChanged: { type: Boolean, default: true },
    factoryReset: { type: Boolean, default: true },
    appUninstallAttempt: { type: Boolean, default: true },
    rootJailbreak: { type: Boolean, default: true },
    mockLocation: { type: Boolean, default: true },
  },
  
  // Statistiques d'utilisation
  statistics: {
    totalUptime: { type: Number, default: 0 },
    averageDailyUsage: { type: Number, default: 0 },
    dataUploaded: { type: Number, default: 0 }, // bytes
    screenshotsCount: { type: Number, default: 0 },
    audioRecordingsCount: { type: Number, default: 0 },
    locationsTracked: { type: Number, default: 0 },
  },
  
  // Tokens de notification
  pushTokens: {
    firebase: String, // Android
    apn: String, // iOS
  },
  
  // Sécurité
  isRooted: {
    type: Boolean,
    default: false,
    detectedAt: Date,
  },
  isJailbroken: {
    type: Boolean,
    default: false,
    detectedAt: Date,
  },
  securityApps: [{
    name: String,
    packageName: String,
    isActive: Boolean,
  }],
}, {
  timestamps: true,
});

// Index
deviceSchema.index({ child: 1, status: 1 });
deviceSchema.index({ platform: 1, status: 1 });
deviceSchema.index({ lastSeen: 1 });

// Méthode pour vérifier si l'appareil est en ligne
deviceSchema.methods.isOnline = function() {
  if (!this.lastSeen) return false;
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return this.lastSeen > fiveMinutesAgo && this.status === 'online';
};

// Mettre à jour le statut
deviceSchema.methods.updateStatus = async function() {
  const wasOnline = this.isOnline();
  this.lastSeen = new Date();
  this.status = wasOnline ? 'online' : 'offline';
  await this.save();
  return this.status;
};

module.exports = mongoose.model('Device', deviceSchema);
