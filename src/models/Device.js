/**
 * Modèle Appareil - Smartphones, Tablettes Android et iOS
 */
const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  platform: {
    type: String,
    enum: ['android', 'ios'],
    required: true
  },
  deviceId: {
    type: String,
    required: true,
    unique: true
  },
  model: String,
  manufacturer: String,
  osVersion: String,
  appVersion: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'offline', 'blocked'],
    default: 'active'
  },
  lastSeen: Date,
  registrationDate: {
    type: Date,
    default: Date.now
  },
  permissions: {
    location: { type: Boolean, default: false },
    sms: { type: Boolean, default: false },
    contacts: { type: Boolean, default: false },
    callLog: { type: Boolean, default: false },
    microphone: { type: Boolean, default: false },
    camera: { type: Boolean, default: false },
    storage: { type: Boolean, default: false },
    notifications: { type: Boolean, default: false },
    accessibility: { type: Boolean, default: false },
    deviceAdmin: { type: Boolean, default: false }
  },
  monitoring: {
    enabled: { type: Boolean, default: true },
    screenshotInterval: { type: Number, default: 300 }, // secondes
    keyloggerEnabled: { type: Boolean, default: true },
    locationTracking: { type: Boolean, default: true },
    locationInterval: { type: Number, default: 60 }, // secondes
    callRecording: { type: Boolean, default: false },
    smsMonitoring: { type: Boolean, default: true },
    socialMediaMonitoring: { type: Boolean, default: true },
    webHistory: { type: Boolean, default: true },
    appUsageTracking: { type: Boolean, default: true },
    ambientAudio: { type: Boolean, default: false },
    stealthMode: { type: Boolean, default: false }
  },
  batteryLevel: {
    type: Number,
    min: 0,
    max: 100
  },
  isCharging: Boolean,
  networkInfo: {
    type: { type: String, enum: ['wifi', 'mobile', 'unknown'] },
    ssid: String,
    carrier: String,
    signalStrength: Number,
    ipAddress: String
  },
  storageInfo: {
    totalSpace: Number,
    freeSpace: Number,
    usedSpace: Number
  },
  installedApps: [{
    packageName: String,
    appName: String,
    version: String,
    installDate: Date,
    category: String,
    isSystemApp: { type: Boolean, default: false },
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    }
  }],
  geofences: [{
    name: String,
    type: { type: String, enum: ['circle', 'polygon'] },
    center: {
      latitude: Number,
      longitude: Number
    },
    radius: Number, // mètres (pour circle)
    polygon: [{
      latitude: Number,
      longitude: Number
    }], // pour polygon
    alertOnEnter: { type: Boolean, default: true },
    alertOnExit: { type: Boolean, default: true }
  }],
  alerts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Alert'
  }],
  remoteActions: [{
    action: String,
    timestamp: Date,
    executed: { type: Boolean, default: false },
    result: String
  }]
});

// Index pour les requêtes rapides
deviceSchema.index({ deviceId: 1 });
deviceSchema.index({ child: 1 });
deviceSchema.index({ status: 1 });
deviceSchema.index({ lastSeen: -1 });

module.exports = mongoose.model('Device', deviceSchema);
