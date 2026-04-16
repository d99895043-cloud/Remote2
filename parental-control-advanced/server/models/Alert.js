const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  // Enfant concerné
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true,
    index: true,
  },
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
  },
  
  // Type d'alerte
  type: {
    type: String,
    enum: [
      'cyberbullying',
      'depression',
      'self-harm',
      'suicide',
      'grooming',
      'adult-content',
      'violence',
      'drugs',
      'weapons',
      'hate-speech',
      'harassment',
      'threats',
      'location-exit',
      'location-enter',
      'sos',
      'low-battery',
      'device-offline',
      'sim-changed',
      'root-jailbreak',
      'app-installation',
      'screen-time-limit',
      'blocked-contact',
      'new-contact',
      'suspicious-activity',
      'custom',
    ],
    required: true,
    index: true,
  },
  
  // Niveau de sévérité
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
    index: true,
  },
  
  // Titre et description
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  
  // Source de l'alerte
  source: {
    type: String,
    enum: ['sms', 'social-media', 'call', 'keylogger', 'location', 'browser', 'app', 'system'],
    required: true,
  },
  
  // Données liées
  relatedData: {
    messageId: String,
    conversationId: String,
    phoneNumber: String,
    contactName: String,
    platform: String,
    url: String,
    appId: String,
    location: {
      latitude: Number,
      longitude: Number,
      address: String,
    },
    screenshotUrl: String,
    recordingUrl: String,
    keywords: [String],
    snippets: [String],
  },
  
  // Analyse IA
  aiAnalysis: {
    confidence: Number,
    categories: [{
      name: String,
      score: Number,
    }],
    sentiment: {
      score: Number,
      label: String,
    },
    recommendedActions: [String],
  },
  
  // Statut
  status: {
    type: String,
    enum: ['new', 'viewed', 'acknowledged', 'resolved', 'false-positive', 'escalated'],
    default: 'new',
    index: true,
  },
  
  // Notifications
  notificationsSent: [{
    type: {
      type: String,
      enum: ['push', 'email', 'sms', 'webhook'],
    },
    sentAt: Date,
    recipient: String,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed'],
    },
    error: String,
  }],
  
  // Actions parentales
  parentActions: [{
    action: {
      type: String,
      enum: ['viewed', 'dismissed', 'blocked_contact', 'restricted_app', 'sent_message', 'called_child', 'contacted_support'],
    },
    performedAt: {
      type: Date,
      default: Date.now,
    },
    notes: String,
  }],
  
  // Résolution
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  resolutionNotes: String,
  
  // Expiration
  expiresAt: Date,
  isExpired: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Index
alertSchema.index({ child: 1, status: 1, createdAt: -1 });
alertSchema.index({ severity: 1, status: 1, createdAt: -1 });
alertSchema.index({ type: 1, createdAt: -1 });
alertSchema.index({ status: 1, createdAt: -1 });
alertSchema.index({ expiresAt: 1 });

// Méthode pour marquer comme vue
alertSchema.methods.markAsViewed = async function(userId) {
  this.status = 'viewed';
  this.parentActions.push({
    action: 'viewed',
    performedAt: new Date(),
  });
  await this.save();
};

// Méthode pour résoudre l'alerte
alertSchema.methods.resolve = async function(userId, notes) {
  this.status = 'resolved';
  this.resolvedAt = new Date();
  this.resolvedBy = userId;
  this.resolutionNotes = notes;
  await this.save();
};

module.exports = mongoose.model('Alert', alertSchema);
