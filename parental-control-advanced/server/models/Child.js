const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
  // Informations personnelles
  firstName: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
  },
  dateOfBirth: {
    type: Date,
  },
  avatar: {
    type: String,
    default: null,
  },
  
  // Parent responsable
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Le parent est requis'],
  },
  
  // Appareils associés
  devices: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
  }],
  
  // Profil de surveillance
  surveillanceProfile: {
    level: {
      type: String,
      enum: ['minimal', 'moderate', 'strict', 'custom'],
      default: 'moderate',
    },
    customSettings: {
      monitorSMS: { type: Boolean, default: true },
      monitorCalls: { type: Boolean, default: true },
      monitorSocialMedia: { type: Boolean, default: true },
      monitorBrowsing: { type: Boolean, default: true },
      monitorLocation: { type: Boolean, default: true },
      monitorApps: { type: Boolean, default: true },
      enableKeylogger: { type: Boolean, default: true },
      enableScreenshots: { type: Boolean, default: true },
      enableAmbientAudio: { type: Boolean, default: false },
      aiAnalysis: { type: Boolean, default: true },
    },
    restrictedCategories: [{
      type: String,
      enum: ['adult-content', 'violence', 'gambling', 'drugs', 'social-media', 'gaming', 'streaming'],
    }],
    allowedContacts: [{
      name: String,
      phone: String,
      approved: { type: Boolean, default: true },
    }],
    blockedContacts: [{
      name: String,
      phone: String,
      reason: String,
    }],
  },
  
  // Contraintes de temps d'écran
  screenTime: {
    dailyLimit: {
      type: Number,
      default: 480, // minutes (8 heures)
    },
    weeklyLimit: {
      type: Number,
      default: 2880, // minutes
    },
    schedule: [{
      day: {
        type: String,
        enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      },
      startTime: String, // Format HH:mm
      endTime: String,
      allowed: { type: Boolean, default: true },
    }],
    bedtime: {
      enabled: { type: Boolean, default: true },
      startTime: { type: String, default: '22:00' },
      endTime: { type: String, default: '07:00' },
    },
    appLimits: [{
      packageName: String,
      appName: String,
      dailyLimit: Number, // minutes
      category: String,
    }],
  },
  
  // Restrictions de contenu
  contentFilters: {
    adultContent: { type: Boolean, default: true },
    violence: { type: Boolean, default: true },
    gambling: { type: Boolean, default: true },
    drugs: { type: Boolean, default: true },
    weapons: { type: Boolean, default: true },
    hateSpeech: { type: Boolean, default: true },
    customBlockedSites: [String],
    customAllowedSites: [String],
    safeSearch: { type: Boolean, default: true },
    youtubeRestricted: { type: Boolean, default: true },
  },
  
  // Géofencing
  geofences: [{
    name: String,
    type: {
      type: String,
      enum: ['circle', 'polygon'],
    },
    center: {
      latitude: Number,
      longitude: Number,
    },
    radius: Number, // mètres (pour circle)
    polygon: [{
      latitude: Number,
      longitude: Number,
    }], // pour polygon
    alertOnEnter: { type: Boolean, default: false },
    alertOnExit: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  }],
  
  // Alertes configurées
  alertSettings: {
    cyberbullying: { type: Boolean, default: true, threshold: 0.7 },
    depression: { type: Boolean, default: true, threshold: 0.7 },
    selfHarm: { type: Boolean, default: true, threshold: 0.6 },
    grooming: { type: Boolean, default: true, threshold: 0.7 },
    adultContent: { type: Boolean, default: true },
    locationAlerts: { type: Boolean, default: true },
    screenTimeAlerts: { type: Boolean, default: true },
    newContacts: { type: Boolean, default: true },
    appInstallation: { type: Boolean, default: true },
  },
  
  // Statistiques
  statistics: {
    totalScreenTime: { type: Number, default: 0 },
    averageDailyScreenTime: { type: Number, default: 0 },
    mostUsedApps: [{
      packageName: String,
      appName: String,
      totalTime: Number,
    }],
    topContacts: [{
      name: String,
      phone: String,
      interactionCount: Number,
    }],
    locationsVisited: [{
      name: String,
      latitude: Number,
      longitude: Number,
      visitCount: Number,
    }],
  },
  
  // Statut
  isActive: {
    type: Boolean,
    default: true,
  },
  lastActive: Date,
}, {
  timestamps: true,
});

// Index
childSchema.index({ parent: 1, isActive: 1 });
childSchema.index({ firstName: 1, lastName: 1 });

module.exports = mongoose.model('Child', childSchema);
